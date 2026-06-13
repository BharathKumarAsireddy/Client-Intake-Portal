"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile, getPrimaryLoan } from "@/lib/data/loan";

export type MessageFormState = {
  error: string | null;
};

export async function sendMessage(
  _prevState: MessageFormState,
  formData: FormData
): Promise<MessageFormState> {
  const message = String(formData.get("message") ?? "").trim();

  if (!message) {
    return { error: "Please enter a message." };
  }

  const { profile } = await getCurrentProfile();
  if (!profile) {
    return { error: "Not signed in." };
  }

  const loan = await getPrimaryLoan(profile.id);
  if (!loan) {
    return { error: "No loan application found." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("messages").insert({
    loan_id: loan.id,
    borrower_id: profile.id,
    sender_type: "borrower",
    sender_name: profile.full_name,
    message,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/messages");
  return { error: null };
}
