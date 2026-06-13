export type LoanStage =
  | "New Lead"
  | "Application Started"
  | "Documents Requested"
  | "Documents Received"
  | "Submitted to Lender"
  | "Processing"
  | "Conditions Requested"
  | "Clear to Close"
  | "Closed"
  | "Lost / Cancelled";

export type DocumentRequestStatus =
  | "requested"
  | "uploaded"
  | "reviewing"
  | "approved"
  | "needs_revision"
  | "rejected";

export type DocumentStatus =
  | "uploaded"
  | "reviewing"
  | "approved"
  | "needs_revision"
  | "rejected";

export type StageHistorySource = "ghl" | "dashboard" | "admin" | "system";

export type SenderType = "borrower" | "processor" | "system";

export type Profile = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  role: string;
  ghl_contact_id: string | null;
  created_at: string;
  updated_at: string;
};

export type Loan = {
  id: string;
  borrower_id: string;
  ghl_opportunity_id: string | null;
  loan_type: string | null;
  loan_amount: number | null;
  property_address: string | null;
  current_stage: LoanStage;
  loan_status: string | null;
  assigned_loan_officer: string | null;
  assigned_processor: string | null;
  target_closing_date: string | null;
  next_step: string | null;
  last_updated_at: string;
  created_at: string;
  updated_at: string;
};

export type DocumentRequest = {
  id: string;
  loan_id: string;
  borrower_id: string;
  document_name: string;
  description: string | null;
  status: DocumentRequestStatus;
  required: boolean;
  due_date: string | null;
  requested_by: string | null;
  revision_note: string | null;
  created_at: string;
  updated_at: string;
};

export type DocumentRow = {
  id: string;
  loan_id: string;
  borrower_id: string;
  document_request_id: string | null;
  file_name: string;
  file_path: string;
  file_type: string | null;
  file_size: number | null;
  status: DocumentStatus;
  revision_note: string | null;
  uploaded_at: string;
};

export type LoanStageHistory = {
  id: string;
  loan_id: string;
  previous_stage: string | null;
  new_stage: string;
  changed_by: string | null;
  source: StageHistorySource | null;
  created_at: string;
};

export type Message = {
  id: string;
  loan_id: string;
  borrower_id: string;
  sender_type: SenderType;
  sender_name: string | null;
  message: string;
  created_at: string;
};

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Partial<Profile> & { id: string };
        Update: Partial<Profile>;
        Relationships: [];
      };
      loans: {
        Row: Loan;
        Insert: Partial<Loan> & { borrower_id: string };
        Update: Partial<Loan>;
        Relationships: [];
      };
      document_requests: {
        Row: DocumentRequest;
        Insert: Partial<DocumentRequest> & {
          loan_id: string;
          borrower_id: string;
          document_name: string;
        };
        Update: Partial<DocumentRequest>;
        Relationships: [];
      };
      documents: {
        Row: DocumentRow;
        Insert: Partial<DocumentRow> & {
          loan_id: string;
          borrower_id: string;
          file_name: string;
          file_path: string;
        };
        Update: Partial<DocumentRow>;
        Relationships: [];
      };
      loan_stage_history: {
        Row: LoanStageHistory;
        Insert: Partial<LoanStageHistory> & {
          loan_id: string;
          new_stage: string;
        };
        Update: Partial<LoanStageHistory>;
        Relationships: [];
      };
      messages: {
        Row: Message;
        Insert: Partial<Message> & {
          loan_id: string;
          borrower_id: string;
          message: string;
        };
        Update: Partial<Message>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
