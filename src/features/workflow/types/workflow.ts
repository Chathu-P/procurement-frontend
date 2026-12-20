export type ProcurementPhaseNumber = 1 | 2 | 3 | 4 | 5 | 6;

export type QuotationVerificationStatus =
  | "DRAFT_UNVERIFIED"
  | "SENT_TO_APPLICANT"
  | "VERIFIED"
  | "DISCREPANCY_FLAGGED";

export type VerificationFieldKey =
  | "supplierIdentity"
  | "specifications"
  | "unitPrice"
  | "quantity"
  | "totalPrice"
  | "warranty"
  | "validity";

export type VerificationOutcome =
  | "PENDING"
  | "VERIFIED"
  | "INCORRECT"
  | "NEEDS_REVIEW";

export interface FieldVerificationEntry {
  outcome: VerificationOutcome;
  note?: string;
}

export type FieldVerificationMap = Record<
  VerificationFieldKey,
  FieldVerificationEntry
>;

export interface ProcurementLineItem {
  id: string;
  description: string;
  quantity: number;
  unit: string;
  estimatedUnitPrice: number;
  specifications: string;
}

export interface TechnicalScore {
  specs: number;
  warranty: number;
  delivery: number;
  compliance: number;
  total: number;
  recommended: boolean;
  evaluatedBy: string;
  evaluatedAt: string;
}

export interface SupplierQuotation {
  id: string;
  supplierId?: string;
  supplierName: string;
  specifications?: string;
  unitPrice?: number;
  quantity?: number;
  amount: number;
  leadTimeDays: number;
  warrantyMonths: number;
  validityDays?: number;
  receivedDate?: string;
  envelopeRef?: string;
  documentName?: string;
  documentType?: string;
  documentUrl?: string;
  enteredBy?: string;
  enteredAt?: string;
  sentToApplicant?: boolean;
  sentToApplicantAt?: string;
  verificationStatus: QuotationVerificationStatus;
  fieldVerifications?: FieldVerificationMap;
  verifiedBy?: string;
  verifiedAt?: string;
  verificationNote?: string;
  notes?: string;
  technicalScore?: TechnicalScore;
}

export interface DraftQuotationPayload {
  supplierId?: string;
  supplierName: string;
  specifications: string;
  unitPrice: number;
  quantity: number;
  amount: number;
  leadTimeDays: number;
  warrantyMonths: number;
  validityDays: number;
  receivedDate: string;
  envelopeRef?: string;
  documentName?: string;
  documentType?: string;
  documentUrl?: string;
  notes?: string;
  sendToApplicant?: boolean;
}

export interface VerifyQuotationPayload {
  verificationStatus: QuotationVerificationStatus;
  supplierName?: string;
  specifications?: string;
  unitPrice?: number;
  quantity?: number;
  amount?: number;
  warrantyMonths?: number;
  validityDays?: number;
  fieldVerifications?: FieldVerificationMap;
  note?: string;
}

export interface PurchaseOrderInfo {
  poNumber: string;
  supplierName: string;
  issuedAt: string;
  totalAmount: number;
  expectedDelivery: string;
}

export interface DeliveryInspectionInfo {
  inspectedAt?: string;
  inspectorName?: string;
  quantityMatch: boolean;
  conditionOk: boolean;
  serialsVerified: boolean;
  notes: string;
  accepted: boolean;
}

export interface DeliveryReceiptInfo {
  arrived: boolean;
  confirmedBy: string;
  confirmedAt: string;
  notes?: string;
}

export interface WorkflowComment {
  id: string;
  authorName: string;
  authorRole: string;
  timestamp: string;
  message: string;
  type: "COMMENT" | "SYSTEM" | "TECHNICAL";
}

export interface ProcurementRequest {
  id: string;
  reference: string;
  title: string;
  department: string;
  requesterName: string;
  phase: ProcurementPhaseNumber;
  status: string;
  estimatedTotal: number;
  budgetAvailable?: boolean;
  budgetCode?: string;
  justification: string;
  deadline?: string;
  createdAt: string;
  updatedAt: string;
  items: ProcurementLineItem[];
  quotations: SupplierQuotation[];
  purchaseOrder?: PurchaseOrderInfo;
  deliveryInspection?: DeliveryInspectionInfo;
  deliveryReceipt?: DeliveryReceiptInfo;
  comments: WorkflowComment[];
}

export interface CreateProcurementPayload {
  title: string;
  department: string;
  justification: string;
  budgetCode?: string;
  deadline?: string;
  items: Array<Omit<ProcurementLineItem, "id">>;
}
