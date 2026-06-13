-- ============================================================
-- Mortgage Borrower Portal - Initial Schema
-- ============================================================

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
-- profiles
-- ------------------------------------------------------------
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text unique,
  phone text,
  role text default 'borrower',
  ghl_contact_id text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- ------------------------------------------------------------
-- loans
-- ------------------------------------------------------------
create table if not exists loans (
  id uuid primary key default gen_random_uuid(),
  borrower_id uuid references profiles(id) on delete cascade,
  ghl_opportunity_id text,
  loan_type text,
  loan_amount numeric,
  property_address text,
  current_stage text default 'New Lead',
  loan_status text,
  assigned_loan_officer text,
  assigned_processor text,
  target_closing_date date,
  next_step text,
  last_updated_at timestamp with time zone default now(),
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

create index if not exists loans_borrower_id_idx on loans(borrower_id);
create index if not exists loans_ghl_opportunity_id_idx on loans(ghl_opportunity_id);

-- ------------------------------------------------------------
-- document_requests
-- ------------------------------------------------------------
create table if not exists document_requests (
  id uuid primary key default gen_random_uuid(),
  loan_id uuid references loans(id) on delete cascade,
  borrower_id uuid references profiles(id) on delete cascade,
  document_name text not null,
  description text,
  status text default 'requested' check (
    status in ('requested', 'uploaded', 'reviewing', 'approved', 'needs_revision', 'rejected')
  ),
  required boolean default true,
  due_date date,
  requested_by text,
  revision_note text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

create index if not exists document_requests_loan_id_idx on document_requests(loan_id);
create index if not exists document_requests_borrower_id_idx on document_requests(borrower_id);

-- ------------------------------------------------------------
-- documents
-- ------------------------------------------------------------
create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  loan_id uuid references loans(id) on delete cascade,
  borrower_id uuid references profiles(id) on delete cascade,
  document_request_id uuid references document_requests(id) on delete set null,
  file_name text not null,
  file_path text not null,
  file_type text,
  file_size integer,
  status text default 'uploaded' check (
    status in ('uploaded', 'reviewing', 'approved', 'needs_revision', 'rejected')
  ),
  revision_note text,
  uploaded_at timestamp with time zone default now()
);

create index if not exists documents_loan_id_idx on documents(loan_id);
create index if not exists documents_borrower_id_idx on documents(borrower_id);
create index if not exists documents_document_request_id_idx on documents(document_request_id);

-- ------------------------------------------------------------
-- loan_stage_history
-- ------------------------------------------------------------
create table if not exists loan_stage_history (
  id uuid primary key default gen_random_uuid(),
  loan_id uuid references loans(id) on delete cascade,
  previous_stage text,
  new_stage text,
  changed_by text,
  source text check (source in ('ghl', 'dashboard', 'admin', 'system')),
  created_at timestamp with time zone default now()
);

create index if not exists loan_stage_history_loan_id_idx on loan_stage_history(loan_id);

-- ------------------------------------------------------------
-- messages
-- ------------------------------------------------------------
create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  loan_id uuid references loans(id) on delete cascade,
  borrower_id uuid references profiles(id) on delete cascade,
  sender_type text check (sender_type in ('borrower', 'processor', 'system')),
  sender_name text,
  message text not null,
  created_at timestamp with time zone default now()
);

create index if not exists messages_loan_id_idx on messages(loan_id);

-- ============================================================
-- Row Level Security
-- ============================================================

alter table profiles enable row level security;
alter table loans enable row level security;
alter table document_requests enable row level security;
alter table documents enable row level security;
alter table loan_stage_history enable row level security;
alter table messages enable row level security;

-- profiles: a user can read/update only their own profile
create policy "Profiles: select own" on profiles
  for select using (auth.uid() = id);

create policy "Profiles: update own" on profiles
  for update using (auth.uid() = id);

create policy "Profiles: insert own" on profiles
  for insert with check (auth.uid() = id);

-- loans: borrower can read only their own loans
create policy "Loans: select own" on loans
  for select using (auth.uid() = borrower_id);

-- document_requests: borrower can read their own, and update status to
-- 'uploaded' as part of the upload flow
create policy "Document requests: select own" on document_requests
  for select using (auth.uid() = borrower_id);

create policy "Document requests: update own status" on document_requests
  for update using (auth.uid() = borrower_id);

-- documents: borrower can read/insert only their own documents
create policy "Documents: select own" on documents
  for select using (auth.uid() = borrower_id);

create policy "Documents: insert own" on documents
  for insert with check (auth.uid() = borrower_id);

-- loan_stage_history: borrower can read history for their own loans
create policy "Loan stage history: select own" on loan_stage_history
  for select using (
    exists (
      select 1 from loans
      where loans.id = loan_stage_history.loan_id
        and loans.borrower_id = auth.uid()
    )
  );

-- messages: borrower can read/insert messages on their own loans
create policy "Messages: select own" on messages
  for select using (auth.uid() = borrower_id);

create policy "Messages: insert own" on messages
  for insert with check (auth.uid() = borrower_id);

-- ============================================================
-- Trigger: auto-create profile on auth.users insert
-- ============================================================

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, new.raw_user_meta_data->>'full_name', new.email)
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- Trigger: keep updated_at fresh
-- ============================================================

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_profiles_updated_at on profiles;
create trigger set_profiles_updated_at
  before update on profiles
  for each row execute procedure public.set_updated_at();

drop trigger if exists set_loans_updated_at on loans;
create trigger set_loans_updated_at
  before update on loans
  for each row execute procedure public.set_updated_at();

drop trigger if exists set_document_requests_updated_at on document_requests;
create trigger set_document_requests_updated_at
  before update on document_requests
  for each row execute procedure public.set_updated_at();

-- ============================================================
-- Storage bucket for borrower documents
-- ============================================================

insert into storage.buckets (id, name, public)
values ('borrower-documents', 'borrower-documents', false)
on conflict (id) do nothing;

-- Storage path convention: borrowers/{borrower_id}/loans/{loan_id}/{file_name}
-- The first path segment after the bucket root must equal the user's own id.

create policy "Borrower documents: read own"
  on storage.objects for select
  using (
    bucket_id = 'borrower-documents'
    and (storage.foldername(name))[1] = 'borrowers'
    and (storage.foldername(name))[2] = auth.uid()::text
  );

create policy "Borrower documents: upload own"
  on storage.objects for insert
  with check (
    bucket_id = 'borrower-documents'
    and (storage.foldername(name))[1] = 'borrowers'
    and (storage.foldername(name))[2] = auth.uid()::text
  );
