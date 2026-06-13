import { FileText } from "lucide-react";
import { DocumentRequestList } from "@/components/dashboard/document-request-list";
import { UploadedDocumentsTable } from "@/components/dashboard/uploaded-documents-table";
import { EmptyState } from "@/components/dashboard/empty-state";
import {
  getCurrentProfile,
  getDocumentRequests,
  getDocuments,
  getPrimaryLoan,
} from "@/lib/data/loan";

export default async function DocumentsPage() {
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
        description="Once your loan officer creates your application, document requests will show up here."
      />
    );
  }

  const [documentRequests, documents] = await Promise.all([
    getDocumentRequests(loan.id),
    getDocuments(loan.id),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Documents</h1>
      <DocumentRequestList loanId={loan.id} documentRequests={documentRequests} />
      <UploadedDocumentsTable documents={documents} />
    </div>
  );
}
