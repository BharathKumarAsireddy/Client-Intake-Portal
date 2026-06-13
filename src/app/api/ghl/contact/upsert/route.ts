import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { upsertContact } from "@/lib/ghl/client";

const DEFAULT_TAGS = ["Mortgage Borrower", "Dashboard User"];

/**
 * Syncs the signed-in borrower's profile to a GHL contact and stores the
 * resulting ghl_contact_id. Intended to be called right after registration.
 */
export async function POST() {
  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  const user = userData?.user;

  if (userError || !user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  try {
    const { contact } = await upsertContact({
      name: profile.full_name ?? undefined,
      email: profile.email ?? user.email ?? "",
      phone: profile.phone ?? undefined,
      tags: DEFAULT_TAGS,
    });

    const admin = createAdminClient();
    await admin
      .from("profiles")
      .update({ ghl_contact_id: contact.id })
      .eq("id", user.id);

    return NextResponse.json({ ghl_contact_id: contact.id });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "GHL sync failed" },
      { status: 502 }
    );
  }
}
