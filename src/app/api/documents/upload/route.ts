import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { addContactNote } from "@/lib/ghl/client";
import { ALLOWED_FILE_TYPES, MAX_FILE_SIZE_BYTES } from "@/lib/constants";

const STORAGE_BUCKET = "borrower-documents";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  const user = userData?.user;

  if (userError || !user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const loanId = formData.get("loan_id");
  const documentRequestId = formData.get("document_request_id");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "file is required" }, { status: 400 });
  }
  if (typeof loanId !== "string" || !loanId) {
    return NextResponse.json({ error: "loan_id is required" }, { status: 400 });
  }

  if (!Object.keys(ALLOWED_FILE_TYPES).includes(file.type)) {
    return NextResponse.json(
      { error: "Unsupported file type" },
      { status: 400 }
    );
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return NextResponse.json(
      { error: "File exceeds the 25MB limit" },
      { status: 400 }
    );
  }

  // Verify the loan belongs to the current user (RLS-enforced).
  const { data: loan } = await supabase
    .from("loans")
    .select("id, borrower_id")
    .eq("id", loanId)
    .maybeSingle();

  if (!loan || loan.borrower_id !== user.id) {
    return NextResponse.json({ error: "Loan not found" }, { status: 404 });
  }

  let documentRequest: { id: string } | null = null;
  if (typeof documentRequestId === "string" && documentRequestId) {
    const { data } = await supabase
      .from("document_requests")
      .select("id, loan_id, borrower_id")
      .eq("id", documentRequestId)
      .maybeSingle();

    if (!data || data.loan_id !== loanId || data.borrower_id !== user.id) {
      return NextResponse.json(
        { error: "Document request not found" },
        { status: 404 }
      );
    }
    documentRequest = { id: data.id };
  }

  const safeFileName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, "_");
  const storagePath = `borrowers/${user.id}/loans/${loanId}/${Date.now()}-${safeFileName}`;

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(storagePath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const { data: documentRow, error: insertError } = await supabase
    .from("documents")
    .insert({
      loan_id: loanId,
      borrower_id: user.id,
      document_request_id: documentRequest?.id ?? null,
      file_name: file.name,
      file_path: storagePath,
      file_type: file.type,
      file_size: file.size,
      status: "uploaded",
    })
    .select("*")
    .single();

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  if (documentRequest) {
    await supabase
      .from("document_requests")
      .update({ status: "uploaded", revision_note: null })
      .eq("id", documentRequest.id);
  }

  // Best-effort GHL note — don't fail the upload if this errors.
  const { data: profile } = await supabase
    .from("profiles")
    .select("ghl_contact_id")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.ghl_contact_id) {
    try {
      await addContactNote(
        profile.ghl_contact_id,
        `Borrower uploaded a new document: ${file.name}`
      );
    } catch {
      // GHL note failures should not block the upload.
    }
  }

  return NextResponse.json({ document: documentRow });
}
