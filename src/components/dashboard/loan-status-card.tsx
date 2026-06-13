import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StageBadge } from "./stage-badge";
import type { Loan } from "@/types/database";
import { formatCurrency, formatDate } from "@/lib/utils";

export function LoanStatusCard({ loan }: { loan: Loan }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div>
          <CardTitle className="text-lg">Loan Status</CardTitle>
          <p className="text-sm text-slate-500">
            {loan.loan_type ?? "Loan"} &middot;{" "}
            {loan.property_address ?? "No property address on file"}
          </p>
        </div>
        <StageBadge stage={loan.current_stage} />
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium uppercase text-slate-500">
              Loan Amount
            </dt>
            <dd className="text-sm font-medium text-slate-900">
              {formatCurrency(loan.loan_amount)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase text-slate-500">
              Target Closing Date
            </dt>
            <dd className="text-sm font-medium text-slate-900">
              {formatDate(loan.target_closing_date)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase text-slate-500">
              Loan Officer
            </dt>
            <dd className="text-sm font-medium text-slate-900">
              {loan.assigned_loan_officer ?? "Not yet assigned"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase text-slate-500">
              Processor
            </dt>
            <dd className="text-sm font-medium text-slate-900">
              {loan.assigned_processor ?? "Not yet assigned"}
            </dd>
          </div>
        </dl>
        <p className="mt-4 text-xs text-slate-400">
          Last updated {formatDate(loan.last_updated_at, true)}
        </p>
      </CardContent>
    </Card>
  );
}
