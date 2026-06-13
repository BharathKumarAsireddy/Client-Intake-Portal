import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isInternalRequest } from "@/lib/internal-auth";
import type { DocumentRequestStatus } from "@/types/database";

/**
 * Creates a new document request for a loan. Server-to-server only —
 * intended to be called from a GHL workflow when the processor requests a
 * new document.
 */
export async function POST(request: Request) {
  if (!isInternalRequest(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const loanId = body?.loan_id as string | undefined;
  const documentName = body?.document_name as string | undefined;

  if (!loanId || !documentName) {
    return NextResponse.json(
      { error: "loan_id and document_name are required" },
      { status: 400 }
    );
  }

  const admin = createAdminClient();

  const { data: loan } = await admin
    .from("loans")
    .select("id, borrower_id")
    .eq("id", loanId)
    .maybeSingle();

  if (!loan) {
    return NextResponse.json({ error: "Loan not found" }, { status: 404 });
  }

  const { data, error } = await admin
    .from("document_requests")
    .insert({
      loan_id: loanId,
      borrower_id: loan.borrower_id,
      document_name: documentName,
      description: body?.description,
      status: (body?.status as DocumentRequestStatus) ?? "requested",
      required: body?.required ?? true,
      due_date: body?.due_date,
      requested_by: body?.requested_by,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ document_request: data });
}
