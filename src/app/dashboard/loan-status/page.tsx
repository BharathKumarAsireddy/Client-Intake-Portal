import { FileText } from "lucide-react";
import { LoanStatusCard } from "@/components/dashboard/loan-status-card";
import { LoanStatusSections } from "@/components/dashboard/loan-status-sections";
import { EmptyState } from "@/components/dashboard/empty-state";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  getCurrentProfile,
  getDocumentRequests,
  getPrimaryLoan,
  getStageHistory,
} from "@/lib/data/loan";
import { formatDate } from "@/lib/utils";

export default async function LoanStatusPage() {
  const { profile } = await getCurrentProfile();

  if (!profile) {
    return <EmptyState icon={FileText} title="We couldn't load your profile" />;
  }

  const loan = await getPrimaryLoan(profile.id);

  if (!loan) {
    return (
      <EmptyState
        icon={FileText}
        title="No loan application yet"
        description="Once your loan officer creates your application, it will show up here."
      />
    );
  }

  const [history, documentRequests] = await Promise.all([
    getStageHistory(loan.id),
    getDocumentRequests(loan.id),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Loan Status</h1>
      <LoanStatusCard loan={loan} />
      <LoanStatusSections
        currentStage={loan.current_stage}
        documentRequests={documentRequests}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Stage History</CardTitle>
        </CardHeader>
        <CardContent>
          {history.length === 0 ? (
            <EmptyState
              title="No history yet"
              description="Stage changes will be recorded here."
            />
          ) : (
            <ul className="space-y-3">
              {history
                .slice()
                .reverse()
                .map((entry) => (
                  <li
                    key={entry.id}
                    className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3 last:border-0 last:pb-0"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {entry.previous_stage
                          ? `${entry.previous_stage} → ${entry.new_stage}`
                          : entry.new_stage}
                      </p>
                      {entry.changed_by ? (
                        <p className="text-xs text-slate-500">
                          Updated by {entry.changed_by}
                        </p>
                      ) : null}
                    </div>
                    <span className="whitespace-nowrap text-xs text-slate-400">
                      {formatDate(entry.created_at, true)}
                    </span>
                  </li>
                ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
