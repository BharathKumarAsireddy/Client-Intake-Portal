import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type {
  DocumentRequestStatus,
  DocumentStatus,
  LoanStage,
} from "@/types/database";

const LOAN_STAGE_STYLES: Record<string, string> = {
  "New Lead": "bg-slate-100 text-slate-700 border-slate-200",
  "Application Started": "bg-slate-100 text-slate-700 border-slate-200",
  "Documents Requested": "bg-amber-100 text-amber-800 border-amber-200",
  "Documents Received": "bg-blue-100 text-blue-800 border-blue-200",
  "Submitted to Lender": "bg-blue-100 text-blue-800 border-blue-200",
  Processing: "bg-blue-100 text-blue-800 border-blue-200",
  "Conditions Requested": "bg-amber-100 text-amber-800 border-amber-200",
  "Clear to Close": "bg-emerald-100 text-emerald-800 border-emerald-200",
  Closed: "bg-emerald-100 text-emerald-800 border-emerald-200",
  "Lost / Cancelled": "bg-red-100 text-red-800 border-red-200",
};

const DOCUMENT_STATUS_STYLES: Record<string, string> = {
  requested: "bg-slate-100 text-slate-700 border-slate-200",
  uploaded: "bg-blue-100 text-blue-800 border-blue-200",
  reviewing: "bg-blue-100 text-blue-800 border-blue-200",
  approved: "bg-emerald-100 text-emerald-800 border-emerald-200",
  needs_revision: "bg-amber-100 text-amber-800 border-amber-200",
  rejected: "bg-red-100 text-red-800 border-red-200",
};

export function StageBadge({
  stage,
  className,
}: {
  stage: LoanStage | string;
  className?: string;
}) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "font-medium",
        LOAN_STAGE_STYLES[stage] ?? "bg-slate-100 text-slate-700 border-slate-200",
        className
      )}
    >
      {stage}
    </Badge>
  );
}

export function DocumentStatusBadge({
  status,
  label,
  className,
}: {
  status: DocumentRequestStatus | DocumentStatus;
  label: string;
  className?: string;
}) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "font-medium",
        DOCUMENT_STATUS_STYLES[status] ??
          "bg-slate-100 text-slate-700 border-slate-200",
        className
      )}
    >
      {label}
    </Badge>
  );
}
