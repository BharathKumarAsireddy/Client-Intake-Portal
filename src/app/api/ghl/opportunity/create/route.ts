import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createOpportunity } from "@/lib/ghl/client";

/**
 * Creates a GHL opportunity for one of the signed-in borrower's loans and
 * stores the resulting ghl_opportunity_id. Intended to be called once after
 * a new loan record is created.
 */
export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  const user = userData?.user;

  if (userError || !user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const loanId = body?.loan_id as string | undefined;

  if (!loanId) {
    return NextResponse.json({ error: "loan_id is required" }, { status: 400 });
  }

  const [{ data: profile }, { data: loan }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase.from("loans").select("*").eq("id", loanId).maybeSingle(),
  ]);

  if (!loan || loan.borrower_id !== user.id) {
    return NextResponse.json({ error: "Loan not found" }, { status: 404 });
  }

  if (!profile?.ghl_contact_id) {
    return NextResponse.json(
      { error: "Borrower has no GHL contact yet. Sync the contact first." },
      { status: 409 }
    );
  }

  try {
    const { opportunity } = await createOpportunity({
      name: `${loan.loan_type ?? "Loan"} - ${profile.full_name ?? profile.email}`,
      contactId: profile.ghl_contact_id,
      monetaryValue: loan.loan_amount ?? undefined,
      pipelineStageId: body?.pipeline_stage_id,
    });

    const admin = createAdminClient();
    await admin
      .from("loans")
      .update({ ghl_opportunity_id: opportunity.id })
      .eq("id", loanId);

    return NextResponse.json({ ghl_opportunity_id: opportunity.id });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "GHL sync failed" },
      { status: 502 }
    );
  }
}
