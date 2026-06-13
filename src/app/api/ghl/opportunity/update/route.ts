import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { updateOpportunity } from "@/lib/ghl/client";
import { isInternalRequest } from "@/lib/internal-auth";

/**
 * Pushes local loan changes (e.g. updated loan amount) to the matching GHL
 * opportunity. Server-to-server only — protected by GHL_WEBHOOK_SECRET.
 *
 * For the reverse direction (GHL stage change -> dashboard), see
 * /api/webhooks/ghl.
 */
export async function PATCH(request: Request) {
  if (!isInternalRequest(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const loanId = body?.loan_id as string | undefined;

  if (!loanId) {
    return NextResponse.json({ error: "loan_id is required" }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data: loan } = await admin
    .from("loans")
    .select("*")
    .eq("id", loanId)
    .maybeSingle();

  if (!loan?.ghl_opportunity_id) {
    return NextResponse.json(
      { error: "Loan has no linked GHL opportunity" },
      { status: 404 }
    );
  }

  try {
    const { opportunity } = await updateOpportunity(loan.ghl_opportunity_id, {
      name: body?.name,
      pipelineStageId: body?.pipeline_stage_id,
      status: body?.status,
      monetaryValue: body?.monetary_value,
    });

    return NextResponse.json({ opportunity });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "GHL sync failed" },
      { status: 502 }
    );
  }
}
