"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Loader2, ExternalLink } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { DocumentStatusBadge } from "./stage-badge";
import { EmptyState } from "./empty-state";
import { DOCUMENT_STATUS_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import type { DocumentRow } from "@/types/database";

export function UploadedDocumentsTable({
  documents,
}: {
  documents: DocumentRow[];
}) {
  const [loadingId, setLoadingId] = useState<string | null>(null);

  async function handleView(doc: DocumentRow) {
    setLoadingId(doc.id);
    try {
      const res = await fetch(`/api/documents/${doc.id}/url`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error ?? "Could not load document");
      }

      window.open(data.url, "_blank", "noopener,noreferrer");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not load document");
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Uploaded Documents</CardTitle>
      </CardHeader>
      <CardContent>
        {documents.length === 0 ? (
          <EmptyState
            title="No documents uploaded yet"
            description="Files you upload will appear here."
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>File</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Uploaded</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {documents.map((doc) => (
                <TableRow key={doc.id}>
                  <TableCell className="font-medium text-slate-900">
                    {doc.file_name}
                  </TableCell>
                  <TableCell>
                    <DocumentStatusBadge
                      status={doc.status}
                      label={DOCUMENT_STATUS_LABELS[doc.status]}
                    />
                  </TableCell>
                  <TableCell className="text-slate-500">
                    {formatDate(doc.uploaded_at, true)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={loadingId === doc.id}
                      onClick={() => handleView(doc)}
                    >
                      {loadingId === doc.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <ExternalLink className="h-4 w-4" />
                      )}
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
