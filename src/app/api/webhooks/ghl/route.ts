import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isInternalRequest } from "@/lib/internal-auth";
import type { LoanStage } from "@/types/database";

/**
 * Webhook target for GHL workflow "Custom Webhook" actions.
 *
 * Configure the GHL workflow to POST JSON shaped like:
 * {
 *   "opportunity_id": "{{opportunity.id}}",
 *   "stage": "Documents Requested",
 *   "status": "open",
 *   "next_step": "Upload your latest bank statement"
 * }
 *
 * and set the header `x-webhook-secret` to the value of GHL_WEBHOOK_SECRET.
 */
export async function POST(request: Request) {
  if (!isInternalRequest(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const opportunityId = body?.opportunity_id as string | undefined;
  const newStage = body?.stage as LoanStage | undefined;

  if (!opportunityId || !newStage) {
    return NextResponse.json(
      { error: "opportunity_id and stage are required" },
      { status: 400 }
    );
  }

  const admin = createAdminClient();

  const { data: loan } = await admin
    .from("loans")
    .select("*")
    .eq("ghl_opportunity_id", opportunityId)
    .maybeSingle();

  if (!loan) {
    return NextResponse.json(
      { error: "No loan found for this opportunity" },
      { status: 404 }
    );
  }

  const previousStage = loan.current_stage;
  const now = new Date().toISOString();

  const { error: updateError } = await admin
    .from("loans")
    .update({
      current_stage: newStage,
      loan_status: body?.status ?? loan.loan_status,
      next_step: body?.next_step ?? loan.next_step,
      last_updated_at: now,
    })
    .eq("id", loan.id);

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 });
  }

  if (previousStage !== newStage) {
    await admin.from("loan_stage_history").insert({
      loan_id: loan.id,
      previous_stage: previousStage,
      new_stage: newStage,
      changed_by: "GHL",
      source: "ghl",
    });
  }

  return NextResponse.json({ success: true });
}
