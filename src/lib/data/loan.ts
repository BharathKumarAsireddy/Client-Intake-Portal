import { createClient } from "@/lib/supabase/server";
import type {
  DocumentRequest,
  DocumentRow,
  Loan,
  LoanStageHistory,
  Message,
  Profile,
} from "@/types/database";

export async function getCurrentProfile(): Promise<{
  profile: Profile | null;
  email: string | null;
}> {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;

  if (!user) {
    return { profile: null, email: null };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return { profile: (profile as Profile) ?? null, email: user.email ?? null };
}

/** MVP assumes a single primary loan per borrower (most recently updated). */
export async function getPrimaryLoan(borrowerId: string): Promise<Loan | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("loans")
    .select("*")
    .eq("borrower_id", borrowerId)
    .order("last_updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return (data as Loan) ?? null;
}

export async function getDocumentRequests(
  loanId: string
): Promise<DocumentRequest[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("document_requests")
    .select("*")
    .eq("loan_id", loanId)
    .order("created_at", { ascending: true });

  return (data as DocumentRequest[]) ?? [];
}

export async function getDocuments(loanId: string): Promise<DocumentRow[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("documents")
    .select("*")
    .eq("loan_id", loanId)
    .order("uploaded_at", { ascending: false });

  return (data as DocumentRow[]) ?? [];
}

export async function getStageHistory(
  loanId: string
): Promise<LoanStageHistory[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("loan_stage_history")
    .select("*")
    .eq("loan_id", loanId)
    .order("created_at", { ascending: true });

  return (data as LoanStageHistory[]) ?? [];
}

export async function getMessages(loanId: string): Promise<Message[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("messages")
    .select("*")
    .eq("loan_id", loanId)
    .order("created_at", { ascending: true });

  return (data as Message[]) ?? [];
}
