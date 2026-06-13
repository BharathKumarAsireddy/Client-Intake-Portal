import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const STORAGE_BUCKET = "borrower-documents";
const SIGNED_URL_EXPIRY_SECONDS = 60;

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  const user = userData?.user;

  if (userError || !user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { id } = await params;

  const { data: document } = await supabase
    .from("documents")
    .select("file_path, borrower_id")
    .eq("id", id)
    .maybeSingle();

  if (!document || document.borrower_id !== user.id) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .createSignedUrl(document.file_path, SIGNED_URL_EXPIRY_SECONDS);

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message ?? "Could not generate URL" },
      { status: 500 }
    );
  }

  return NextResponse.json({ url: data.signedUrl });
}
