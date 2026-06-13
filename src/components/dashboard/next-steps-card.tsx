import { ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Loan } from "@/types/database";

export function NextStepsCard({ loan }: { loan: Loan }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Next Step</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-start gap-3">
          <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
          <p className="text-sm text-slate-700">
            {loan.next_step ?? "No action needed right now — we'll let you know when something is required."}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
