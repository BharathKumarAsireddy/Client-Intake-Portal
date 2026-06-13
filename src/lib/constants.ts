import type {
  DocumentRequestStatus,
  DocumentStatus,
  LoanStage,
} from "@/types/database";

export const LOAN_STAGES: LoanStage[] = [
  "New Lead",
  "Application Started",
  "Documents Requested",
  "Documents Received",
  "Submitted to Lender",
  "Processing",
  "Conditions Requested",
  "Clear to Close",
  "Closed",
];

/** Stages shown on the borrower-facing progress timeline (excludes New Lead). */
export const TIMELINE_STAGES: LoanStage[] = LOAN_STAGES.filter(
  (stage) => stage !== "New Lead"
);

/**
 * Simplified, borrower-facing groupings of the detailed GHL pipeline stages
 * shown on the Loan Status page.
 */
export const LOAN_STATUS_SECTIONS = [
  "Application Submitted",
  "Processing",
  "In Underwriting",
  "Clear to Close",
  "Closed",
] as const;

export type LoanStatusSection = (typeof LOAN_STATUS_SECTIONS)[number];

export const LOAN_STATUS_SECTION_DESCRIPTIONS: Record<
  LoanStatusSection,
  string
> = {
  "Application Submitted":
    "Your application has been received and initial documents are being collected.",
  Processing:
    "Your file has been submitted to the lender and is being processed.",
  "In Underwriting":
    "An underwriter is reviewing your file and may request additional conditions.",
  "Clear to Close":
    "Your loan is approved and ready to schedule closing.",
  Closed: "Your loan has closed. Congratulations!",
};

/** Maps the detailed pipeline stage to the simplified status section. */
export const LOAN_STAGE_SECTION_MAP: Record<LoanStage, LoanStatusSection | null> = {
  "New Lead": "Application Submitted",
  "Application Started": "Application Submitted",
  "Documents Requested": "Application Submitted",
  "Documents Received": "Application Submitted",
  "Submitted to Lender": "Processing",
  Processing: "Processing",
  "Conditions Requested": "In Underwriting",
  "Clear to Close": "Clear to Close",
  Closed: "Closed",
  "Lost / Cancelled": null,
};

export const DOCUMENT_REQUEST_STATUS_LABELS: Record<
  DocumentRequestStatus,
  string
> = {
  requested: "Requested",
  uploaded: "Uploaded",
  reviewing: "In Review",
  approved: "Cleared",
  needs_revision: "Needs Revision",
  rejected: "Rejected",
};

export const DOCUMENT_STATUS_LABELS: Record<DocumentStatus, string> = {
  uploaded: "Uploaded",
  reviewing: "In Review",
  approved: "Cleared",
  needs_revision: "Needs Revision",
  rejected: "Rejected",
};

export type DocumentBucket = "pending" | "in_review" | "cleared";

export const DOCUMENT_BUCKET_LABELS: Record<DocumentBucket, string> = {
  pending: "Pending / Required",
  in_review: "In Review",
  cleared: "Cleared",
};

export function getDocumentBucket(
  status: DocumentRequestStatus
): DocumentBucket {
  switch (status) {
    case "requested":
    case "needs_revision":
      return "pending";
    case "uploaded":
    case "reviewing":
      return "in_review";
    case "approved":
      return "cleared";
    case "rejected":
      return "pending";
    default:
      return "pending";
  }
}

export const ALLOWED_FILE_TYPES: Record<string, string[]> = {
  "application/pdf": [".pdf"],
  "image/png": [".png"],
  "image/jpeg": [".jpg", ".jpeg"],
  "application/msword": [".doc"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [
    ".docx",
  ],
  "application/vnd.ms-excel": [".xls"],
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [
    ".xlsx",
  ],
};

export const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25MB
