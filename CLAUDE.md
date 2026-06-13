# CLAUDE.md

@AGENTS.md

## Project Overview

Build a mortgage borrower dashboard using:

* **Next.js** for frontend and API routes
* **Supabase** for authentication, database, and secure document storage
* **GoHighLevel / GHL** for CRM, pipeline updates, automations, emails, SMS, internal notifications, and loan stage updates

The goal is to create a simple but professional borrower-facing mortgage dashboard where clients can log in, view loan progress, upload required documents, see missing documents, and receive status updates.

This is not intended to be a full enterprise mortgage LOS like Blend or Roostify. It is a custom borrower portal integrated with GHL for CRM and automation.

---

## Main Goal

The application should allow mortgage borrowers to:

1. Create an account or log in securely
2. View their loan application status
3. Track the current loan stage
4. See required/missing documents
5. Upload documents securely
6. View uploaded documents
7. Receive updates when the loan stage changes
8. Communicate with or see their assigned loan officer/processor

The admin/mortgage team will primarily manage the loan pipeline inside GHL.

---

## Tech Stack

### Frontend

* Next.js App Router
* TypeScript
* Tailwind CSS
* Shadcn UI
* Responsive dashboard UI

### Backend

* Next.js API routes / server actions
* Supabase database
* Supabase Auth
* Supabase Storage
* GHL API integration
* GHL webhooks

### CRM / Automation

* GoHighLevel
* Contacts
* Opportunities
* Pipelines
* Custom fields
* Workflows
* Email/SMS automation
* Internal notifications

---

## Core Architecture

```txt
Borrower
   ↓
Next.js Dashboard
   ↓
Next.js API Routes / Server Actions
   ↓
Supabase Auth + Database + Storage
   ↓
GHL API / Webhooks
   ↓
GHL CRM + Pipeline + Automations
```

---

## User Roles

### Borrower

Borrower can:

* Register/login
* View dashboard
* View loan status
* Upload documents
* View required documents
* View assigned loan officer
* View next steps

### Admin / Mortgage Team

Admin/team mostly works inside GHL.

Admin/team can:

* Manage borrower contact
* Move opportunity stages
* Trigger automations
* Request documents
* Receive upload notifications
* Track loan pipeline

Optional future admin dashboard can be added inside the Next.js app.

---

## Main Dashboard Pages

Create the following pages:

```txt
/login
/register
/dashboard
/dashboard/loan-status
/dashboard/documents
/dashboard/profile
/dashboard/messages
/dashboard/settings
```

---

## Borrower Dashboard Requirements

The main borrower dashboard should show:

* Borrower name
* Current loan stage
* Loan type
* Property address
* Loan amount
* Assigned loan officer / processor
* Documents requested
* Documents uploaded
* Missing documents
* Next step
* Last updated date

Example:

```txt
Loan Status: Processing
Loan Type: DSCR Refinance
Property Address: 123 Main St
Missing Documents: Bank Statements, Insurance Quote
Next Step: Waiting for borrower document upload
Assigned Processor: John Smith
```

---

## Mortgage Pipeline Stages

The system should sync with this GHL pipeline:

```txt
New Lead
Application Started
Documents Requested
Documents Received
Submitted to Lender
Processing
Conditions Requested
Clear to Close
Closed
Lost / Cancelled
```

These stages should be stored in Supabase and synced with GHL opportunities.

---

## Supabase Database Schema

Create these tables.

---

### profiles

Stores borrower profile information.

```sql
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text unique,
  phone text,
  role text default 'borrower',
  ghl_contact_id text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);
```

---

### loans

Stores loan/application information.

```sql
create table loans (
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
```

---

### document_requests

Stores required/missing document requests.

```sql
create table document_requests (
  id uuid primary key default gen_random_uuid(),
  loan_id uuid references loans(id) on delete cascade,
  borrower_id uuid references profiles(id) on delete cascade,
  document_name text not null,
  description text,
  status text default 'requested',
  required boolean default true,
  due_date date,
  requested_by text,
  revision_note text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);
```

Allowed document request statuses:

```txt
requested
uploaded
reviewing
approved
needs_revision
rejected
```

When status is `needs_revision`, `revision_note` should contain a short message from the broker/processor explaining what needs to be corrected (e.g. "Please upload all 4 pages of the bank statement"). The dashboard should surface this as a notification/badge on the affected document until the borrower re-uploads and the status changes.

For the borrower-facing "buckets" view (similar to lending platforms like Kiavi), group `document_requests` as follows:

```txt
Pending / Required  -> status in (requested, needs_revision)
In Review           -> status in (uploaded, reviewing)
Cleared             -> status = approved
```

Documents with `needs_revision` should appear in the Pending bucket but visually flagged (e.g. amber badge + revision note) so the borrower knows action is required.

---

### documents

Stores uploaded document metadata.

```sql
create table documents (
  id uuid primary key default gen_random_uuid(),
  loan_id uuid references loans(id) on delete cascade,
  borrower_id uuid references profiles(id) on delete cascade,
  document_request_id uuid references document_requests(id) on delete set null,
  file_name text not null,
  file_path text not null,
  file_type text,
  file_size integer,
  status text default 'uploaded',
  revision_note text,
  uploaded_at timestamp with time zone default now()
);
```

Allowed document statuses:

```txt
uploaded
reviewing
approved
needs_revision
rejected
```

---

### loan_stage_history

Tracks stage changes.

```sql
create table loan_stage_history (
  id uuid primary key default gen_random_uuid(),
  loan_id uuid references loans(id) on delete cascade,
  previous_stage text,
  new_stage text,
  changed_by text,
  source text,
  created_at timestamp with time zone default now()
);
```

Source can be:

```txt
ghl
dashboard
admin
system
```

---

### messages

Optional simple communication table.

```sql
create table messages (
  id uuid primary key default gen_random_uuid(),
  loan_id uuid references loans(id) on delete cascade,
  borrower_id uuid references profiles(id) on delete cascade,
  sender_type text,
  sender_name text,
  message text not null,
  created_at timestamp with time zone default now()
);
```

---

## Supabase Storage

Create a private storage bucket:

```txt
borrower-documents
```

Documents must not be public.

Use signed URLs when borrowers need to view/download uploaded documents.

Storage path format:

```txt
borrowers/{borrower_id}/loans/{loan_id}/{file_name}
```

Example:

```txt
borrowers/123/loans/456/bank-statement.pdf
```

---

## Security Requirements

Important:

* Never expose Supabase service role key on frontend
* Never expose GHL API key on frontend
* All GHL API calls must happen server-side only
* All document uploads must be tied to authenticated users
* Borrowers can only access their own loan and documents
* Use Supabase Row Level Security
* Use signed URLs for private documents
* Validate file type and file size before upload

Allowed file types:

```txt
PDF
PNG
JPG
JPEG
DOC
DOCX
XLS
XLSX
```

Max file size:

```txt
25MB
```

---

## Environment Variables

Create `.env.local` with:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

GHL_API_KEY=
GHL_LOCATION_ID=
GHL_PIPELINE_ID=

GHL_WEBHOOK_SECRET=

NEXT_PUBLIC_APP_URL=
```

Do not expose private keys to the client.

---

## GHL Integration Requirements

GHL should be used for:

* Creating/updating contacts
* Creating/updating opportunities
* Tracking pipeline stages
* Sending emails
* Sending SMS
* Internal notifications
* Workflow triggers

---

## GHL Contact Sync

When a borrower registers or submits an intake form:

1. Create or update contact in GHL
2. Save `ghl_contact_id` in Supabase `profiles`
3. Add appropriate tag in GHL

Suggested tags:

```txt
Mortgage Borrower
Dashboard User
Application Started
Documents Requested
```

---

## GHL Opportunity Sync

When a loan is created:

1. Create opportunity in GHL
2. Assign it to the mortgage pipeline
3. Set the correct stage
4. Save `ghl_opportunity_id` in Supabase `loans`

Opportunity should include:

* Borrower name
* Loan type
* Property address
* Loan amount
* Current stage

---

## Webhook Flow: GHL to Dashboard

When the mortgage team changes the loan stage inside GHL, GHL should send a webhook to:

```txt
POST /api/webhooks/ghl
```

The webhook should:

1. Verify webhook secret
2. Find matching loan using `ghl_opportunity_id`
3. Update `loans.current_stage`
4. Add record to `loan_stage_history`
5. Update `last_updated_at`
6. Show updated stage inside borrower dashboard

---

## Dashboard to GHL Flow

When borrower uploads documents:

1. Upload file to Supabase Storage
2. Save metadata in `documents`
3. Update related `document_requests` status to `uploaded`
4. Send update to GHL:

   * Add note to contact/opportunity
   * Update custom field if needed
   * Trigger workflow if needed
5. Notify internal team through GHL workflow

---

## API Routes to Build

Create these API routes:

```txt
POST /api/ghl/contact/upsert
POST /api/ghl/opportunity/create
PATCH /api/ghl/opportunity/update
POST /api/webhooks/ghl
POST /api/documents/upload
GET /api/documents
GET /api/loan/status
POST /api/document-requests/create
PATCH /api/document-requests/update
```

All sensitive routes must run server-side only.

---

## UI Components Needed

Create reusable components:

```txt
DashboardLayout
Sidebar
TopNav
LoanStatusCard
LoanProgressTimeline
DocumentUploadCard
DocumentRequestList
UploadedDocumentsTable
ProfileCard
NextStepsCard
StageBadge
EmptyState
LoadingState
```

---

## Loan Progress Timeline

Create a clean horizontal or vertical timeline showing:

```txt
Application Started
Documents Requested
Documents Received
Submitted to Lender
Processing
Conditions Requested
Clear to Close
Closed
```

Highlight the current stage.

---

## Document Upload UX

Borrower should see requested documents like:

```txt
Bank Statements - Requested
Driver's License - Uploaded
Purchase Contract - Approved
Insurance Quote - Missing
```

Each document request should have:

* Document name
* Description
* Status
* Due date
* Upload button
* Uploaded file name if available

---

## Automation Examples in GHL

Create GHL workflows for:

### New Application Started

Trigger:

```txt
New opportunity created
```

Actions:

```txt
Send borrower welcome email
Send borrower welcome SMS
Notify assigned loan officer
Add tag: Application Started
```

---

### Documents Requested

Trigger:

```txt
Opportunity stage changed to Documents Requested
```

Actions:

```txt
Send email with dashboard link
Send SMS reminder
Notify processor
Wait 2 days
If documents still missing, send reminder
```

---

### Document Uploaded

Trigger:

```txt
Webhook/custom event from dashboard
```

Actions:

```txt
Notify internal team
Add note to contact
Send confirmation to borrower
```

---

### Stage Update

Trigger:

```txt
Opportunity stage changed
```

Actions:

```txt
Send borrower status update email/SMS
Send webhook to Next.js dashboard
Update dashboard status
```

---

## Design Style

Use a clean mortgage/finance dashboard design.

Style should be:

* Professional
* Simple
* Trustworthy
* Mobile-friendly
* Easy for non-technical borrowers

Suggested UI feel:

```txt
White background
Soft gray sections
Blue or dark navy accents
Clear status badges
Simple cards
Minimal clutter
```

---

## Important Limitations

Do not build this as a full mortgage LOS.

Do not try to replace:

* Encompass
* Blend
* Roostify
* Arive
* LendingPad

This is a lightweight borrower portal connected to GHL.

---

## MVP Scope

Build these first:

1. Borrower login/register
2. Borrower dashboard
3. Loan status card
4. Loan progress timeline
5. Document request list
6. Secure document upload
7. Supabase database/storage
8. GHL contact sync
9. GHL opportunity sync
10. GHL webhook for stage updates

---

## Future Features

Can add later:

* Admin dashboard
* Loan officer dashboard
* Borrower chat
* E-signature integration
* Document approval/rejection workflow
* Audit trail
* AI document checklist
* Loan calculator
* Calendar appointment booking
* Multi-loan support per borrower
* White-label support for multiple mortgage brokers

---

## Development Rules

* Use TypeScript
* Use server-side API calls for GHL
* Do not expose secrets
* Keep components reusable
* Keep database structure clean
* Use Supabase RLS
* Use protected routes
* Use clean error handling
* Validate all user input
* Add loading and empty states
* Make UI mobile responsive

---

## Final Product Description

The final product should be a custom borrower dashboard for mortgage professionals.

Borrowers can log in, see their current loan stage, upload requested documents, and track progress.

GHL remains the main CRM and automation engine.

Supabase handles secure authentication, database, and document storage.

Next.js provides the customer-facing dashboard and backend API routes.

The system should feel like a simple mortgage client portal, not a full enterprise loan origination system.
