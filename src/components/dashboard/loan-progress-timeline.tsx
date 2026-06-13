import { Check } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { TIMELINE_STAGES } from "@/lib/constants";
import type { LoanStage } from "@/types/database";

export function LoanProgressTimeline({
  currentStage,
}: {
  currentStage: LoanStage;
}) {
  const currentIndex = TIMELINE_STAGES.indexOf(currentStage);
  const isCancelled = currentStage === "Lost / Cancelled";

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
          <ol className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-2">
            {TIMELINE_STAGES.map((stage, index) => {
              const isComplete = currentIndex > index;
              const isCurrent = currentIndex === index;

              return (
                <li
                  key={stage}
                  className="flex flex-1 items-start gap-3 sm:flex-col sm:items-stretch sm:gap-2"
                >
                  <div className="flex items-center gap-2 sm:w-full">
                    <span
                      className={cn(
                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                        isComplete && "border-slate-900 bg-slate-900 text-white",
                        isCurrent &&
                          "border-blue-600 bg-blue-600 text-white",
                        !isComplete &&
                          !isCurrent &&
                          "border-slate-300 bg-white text-slate-400"
                      )}
                    >
                      {isComplete ? <Check className="h-3.5 w-3.5" /> : index + 1}
                    </span>
                    <div
                      className={cn(
                        "hidden h-0.5 flex-1 sm:block",
                        isComplete || isCurrent
                          ? "bg-slate-900"
                          : "bg-slate-200",
                        index === TIMELINE_STAGES.length - 1 && "sm:hidden"
                      )}
                    />
                  </div>
                  <span
                    className={cn(
                      "text-xs font-medium",
                      isCurrent
                        ? "text-blue-700"
                        : isComplete
                          ? "text-slate-900"
                          : "text-slate-400"
                    )}
                  >
                    {stage}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
