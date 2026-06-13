import { AlertTriangle, FileCheck2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DocumentStatusBadge } from "./stage-badge";
import { DocumentUploadButton } from "./document-upload-button";
import { EmptyState } from "./empty-state";
import {
  DOCUMENT_BUCKET_LABELS,
  DOCUMENT_REQUEST_STATUS_LABELS,
  getDocumentBucket,
  type DocumentBucket,
} from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import type { DocumentRequest } from "@/types/database";

const BUCKET_ORDER: DocumentBucket[] = ["pending", "in_review", "cleared"];

export function DocumentRequestList({
  loanId,
  documentRequests,
}: {
  loanId: string;
  documentRequests: DocumentRequest[];
}) {
  const buckets: Record<DocumentBucket, DocumentRequest[]> = {
    pending: [],
    in_review: [],
    cleared: [],
  };

  for (const request of documentRequests) {
    buckets[getDocumentBucket(request.status)].push(request);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Document Checklist</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="pending">
          <TabsList>
            {BUCKET_ORDER.map((bucket) => (
              <TabsTrigger key={bucket} value={bucket}>
                {DOCUMENT_BUCKET_LABELS[bucket]} ({buckets[bucket].length})
              </TabsTrigger>
            ))}
          </TabsList>

          {BUCKET_ORDER.map((bucket) => (
            <TabsContent key={bucket} value={bucket} className="mt-4">
              {buckets[bucket].length === 0 ? (
                <EmptyState
                  icon={FileCheck2}
                  title="Nothing here"
                  description="There's nothing in this section right now."
                />
              ) : (
                <ul className="space-y-3">
                  {buckets[bucket].map((request) => (
                    <li
                      key={request.id}
                      className="rounded-lg border border-slate-200 p-4"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-slate-900">
                              {request.document_name}
                            </p>
                            <DocumentStatusBadge
                              status={request.status}
                              label={DOCUMENT_REQUEST_STATUS_LABELS[request.status]}
                            />
                          </div>
                          {request.description ? (
                            <p className="text-sm text-slate-500">
                              {request.description}
                            </p>
                          ) : null}
                          {request.due_date ? (
                            <p className="text-xs text-slate-400">
                              Due {formatDate(request.due_date)}
                            </p>
                          ) : null}
                        </div>

                        {bucket !== "cleared" ? (
                          <DocumentUploadButton
                            loanId={loanId}
                            documentRequestId={request.id}
                            label={
                              request.status === "needs_revision"
                                ? "Re-upload"
                                : "Upload"
                            }
                          />
                        ) : null}
                      </div>

                      {request.status === "needs_revision" &&
                      request.revision_note ? (
                        <div className="mt-3 flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-3">
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                          <div>
                            <p className="text-sm font-medium text-amber-800">
                              Revision needed
                            </p>
                            <p className="text-sm text-amber-700">
                              {request.revision_note}
                            </p>
                          </div>
                        </div>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
}
