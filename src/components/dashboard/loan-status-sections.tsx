import { AlertTriangle, Check } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  DOCUMENT_REQUEST_STATUS_LABELS,
  LOAN_STAGE_SECTION_MAP,
  LOAN_STATUS_SECTIONS,
  LOAN_STATUS_SECTION_DESCRIPTIONS,
} from "@/lib/constants";
import { DocumentStatusBadge } from "./stage-badge";
import type { DocumentRequest, LoanStage } from "@/types/database";

export function LoanStatusSections({
  currentStage,
  documentRequests,
}: {
  currentStage: LoanStage;
  documentRequests: DocumentRequest[];
}) {
  const isCancelled = currentStage === "Lost / Cancelled";
  const currentSection = LOAN_STAGE_SECTION_MAP[currentStage];
  const currentIndex = currentSection
    ? LOAN_STATUS_SECTIONS.indexOf(currentSection)
    : -1;

  const actionItems = documentRequests.filter(
    (request) =>
      request.status === "requested" || request.status === "needs_revision"
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Loan Progress</CardTitle>
      </CardHeader>
      <CardContent>
        {isCancelled ? (
          <p className="text-sm text-red-600">
            This application has been cancelled. Contact your loan officer
            for details.
          </p>
        ) : (
          <ol>
            {LOAN_STATUS_SECTIONS.map((section, index) => {
              const isComplete = currentIndex > index;
              const isCurrent = currentIndex === index;
              const isLast = index === LOAN_STATUS_SECTIONS.length - 1;

              return (
                <li key={section} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <span
                      className={cn(
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                        isComplete &&
                          "border-slate-900 bg-slate-900 text-white",
                        isCurrent &&
                          "border-blue-600 bg-blue-600 text-white",
                        !isComplete &&
                          !isCurrent &&
                          "border-slate-300 bg-white text-slate-400"
                      )}
                    >
                      {isComplete ? <Check className="h-4 w-4" /> : index + 1}
                    </span>
                    {!isLast ? (
                      <div
                        className={cn(
                          "mt-1 w-0.5 flex-1",
                          isComplete ? "bg-slate-900" : "bg-slate-200"
                        )}
                      />
                    ) : null}
                  </div>

                  <div className={cn("flex-1", !isLast && "pb-6")}>
                    <p
                      className={cn(
                        "text-sm font-semibold",
                        isCurrent
                          ? "text-blue-700"
                          : isComplete
                            ? "text-slate-900"
                            : "text-slate-400"
                      )}
                    >
                      {section}
                    </p>
                    <p
                      className={cn(
                        "mt-1 text-sm",
                        isCurrent || isComplete
                          ? "text-slate-600"
                          : "text-slate-400"
                      )}
                    >
                      {LOAN_STATUS_SECTION_DESCRIPTIONS[section]}
                    </p>

                    {isCurrent && actionItems.length > 0 ? (
                      <div className="mt-3 space-y-2">
                        {actionItems.map((request) => {
                          const needsRevision =
                            request.status === "needs_revision";

                          return (
                            <div
                              key={request.id}
                              className={cn(
                                "flex items-start gap-2 rounded-md border p-3",
                                needsRevision
                                  ? "border-amber-200 bg-amber-50"
                                  : "border-slate-200 bg-slate-50"
                              )}
                            >
                              <AlertTriangle
                                className={cn(
                                  "mt-0.5 h-4 w-4 shrink-0",
                                  needsRevision
                                    ? "text-amber-600"
                                    : "text-slate-500"
                                )}
                              />
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="text-sm font-medium text-slate-900">
                                    {request.document_name}
                                  </p>
                                  <DocumentStatusBadge
                                    status={request.status}
                                    label={
                                      DOCUMENT_REQUEST_STATUS_LABELS[
                                        request.status
                                      ]
                                    }
                                  />
                                </div>
                                {needsRevision && request.revision_note ? (
                                  <p className="mt-1 text-sm text-amber-700">
                                    {request.revision_note}
                                  </p>
                                ) : request.description ? (
                                  <p className="mt-1 text-sm text-slate-500">
                                    {request.description}
                                  </p>
                                ) : null}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
