"use client";

import { useActionState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { sendMessage, type MessageFormState } from "./actions";

const initialState: MessageFormState = { error: null };

export function MessageForm() {
  const [state, formAction, pending] = useActionState(
    sendMessage,
    initialState
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!pending && !state.error) {
      formRef.current?.reset();
    }
  }, [pending, state.error]);

  return (
    <form ref={formRef} action={formAction} className="space-y-2">
      <Textarea
        name="message"
        placeholder="Send a message to your loan team..."
        required
        rows={3}
      />
      {state.error ? (
        <p className="text-sm text-red-600">{state.error}</p>
      ) : null}
      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? "Sending..." : "Send"}
        </Button>
      </div>
    </form>
  );
}
