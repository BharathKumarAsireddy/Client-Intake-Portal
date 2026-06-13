import { MessageSquare } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { cn, formatDate } from "@/lib/utils";
import {
  getCurrentProfile,
  getMessages,
  getPrimaryLoan,
} from "@/lib/data/loan";
import { MessageForm } from "./message-form";

export default async function MessagesPage() {
  const { profile } = await getCurrentProfile();

  if (!profile) {
    return <EmptyState icon={MessageSquare} title="We couldn't load your profile" />;
  }

  const loan = await getPrimaryLoan(profile.id);

  if (!loan) {
    return (
      <EmptyState
        icon={MessageSquare}
        title="No loan application yet"
        description="Once your loan officer creates your application, you can message your team here."
      />
    );
  }

  const messages = await getMessages(loan.id);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Messages</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            Conversation with your loan team
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {messages.length === 0 ? (
            <EmptyState
              icon={MessageSquare}
              title="No messages yet"
              description="Send a message to your loan officer or processor below."
            />
          ) : (
            <ul className="space-y-3">
              {messages.map((msg) => {
                const isBorrower = msg.sender_type === "borrower";
                return (
                  <li
                    key={msg.id}
                    className={cn(
                      "flex flex-col gap-1 rounded-lg p-3 text-sm",
                      isBorrower
                        ? "ml-auto max-w-[80%] bg-slate-900 text-white"
                        : "mr-auto max-w-[80%] bg-slate-100 text-slate-900"
                    )}
                  >
                    <p>{msg.message}</p>
                    <span
                      className={cn(
                        "text-xs",
                        isBorrower ? "text-slate-300" : "text-slate-500"
                      )}
                    >
                      {msg.sender_name ?? (isBorrower ? "You" : "Team")} &middot;{" "}
                      {formatDate(msg.created_at, true)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}

          <MessageForm />
        </CardContent>
      </Card>
    </div>
  );
}
