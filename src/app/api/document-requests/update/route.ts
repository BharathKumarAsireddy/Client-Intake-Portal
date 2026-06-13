import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isInternalRequest } from "@/lib/internal-auth";
import type { DocumentRequestStatus } from "@/types/database";

const ALLOWED_STATUSES: DocumentRequestStatus[] = [
  "requested",
  "uploaded",
  "reviewing",
  "approved",
  "needs_revision",
  "rejected",
];

/**
 * Updates the status (and optional revision note) of a document request.
 * Server-to-server only — intended to be called from a GHL workflow when
 * the processor reviews, approves, or requests corrections on a document.
 */
export async function PATCH(request: Request) {
  if (!isInternalRequest(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const documentRequestId = body?.document_request_id as string | undefined;
  const status = body?.status as DocumentRequestStatus | undefined;

  if (!documentRequestId || !status) {
    return NextResponse.json(
      { error: "document_request_id and status are required" },
      { status: 400 }
    );
  }

  if (!ALLOWED_STATUSES.includes(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  if (status === "needs_revision" && !body?.revision_note) {
    return NextResponse.json(
      { error: "revision_note is required when status is needs_revision" },
      { status: 400 }
    );
  }

  const admin = createAdminClient();

  const { data, error } = await admin
    .from("document_requests")
    .update({
      status,
      revision_note: status === "needs_revision" ? body.revision_note : null,
    })
    .eq("id", documentRequestId)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ document_request: data });
}
