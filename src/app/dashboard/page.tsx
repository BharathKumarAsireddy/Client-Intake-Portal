import { FileText } from "lucide-react";
import { LoanStatusCard } from "@/components/dashboard/loan-status-card";
import { LoanProgressTimeline } from "@/components/dashboard/loan-progress-timeline";
import { NextStepsCard } from "@/components/dashboard/next-steps-card";
import { EmptyState } from "@/components/dashboard/empty-state";
import {
  getCurrentProfile,
  getDocumentRequests,
  getPrimaryLoan,
} from "@/lib/data/loan";
import { getDocumentBucket } from "@/lib/constants";

export default async function DashboardOverviewPage() {
  const { profile } = await getCurrentProfile();

  if (!profile) {
    return (
      <EmptyState
        icon={FileText}
        title="We couldn't load your profile"
        description="Please try refreshing the page or contact support."
      />
    );
  }

  const loan = await getPrimaryLoan(profile.id);

  if (!loan) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold text-slate-900">
          Welcome, {profile.full_name ?? "there"}
        </h1>
        <EmptyState
          icon={FileText}
          title="No loan application yet"
          description="Once your loan officer creates your application, it will show up here."
        />
      </div>
    );
  }

  const documentRequests = await getDocumentRequests(loan.id);
  const pendingCount = documentRequests.filter(
    (r) => getDocumentBucket(r.status) === "pending"
  ).length;
  const clearedCount = documentRequests.filter(
    (r) => getDocumentBucket(r.status) === "cleared"
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">
          Welcome, {profile.full_name ?? "there"}
        </h1>
        <p className="text-sm text-slate-500">
          Here&apos;s the latest on your loan application.
        </p>
      </div>

      <LoanStatusCard loan={loan} />
      <LoanProgressTimeline currentStage={loan.current_stage} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <NextStepsCard loan={loan} />
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-sm font-medium text-slate-900">Documents</p>
          <p className="mt-2 text-sm text-slate-600">
            {pendingCount > 0
              ? `${pendingCount} document${pendingCount === 1 ? "" : "s"} need your attention`
              : "All requested documents are in or cleared"}
          </p>
          <p className="text-sm text-slate-600">
            {clearedCount} document{clearedCount === 1 ? "" : "s"} cleared
          </p>
        </div>
      </div>
    </div>
  );
}
