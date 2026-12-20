import { apiClient } from "../../../shared/api/axiosClient";
import type {
  CreateProcurementPayload,
  DeliveryInspectionInfo,
  DraftQuotationPayload,
  ProcurementRequest,
  TechnicalScore,
  VerifyQuotationPayload,
} from "../types/workflow";

export async function getWorkflowRequests(): Promise<ProcurementRequest[]> {
  const response = await apiClient.get<ProcurementRequest[]>("/workflow/requests");
  return response.data;
}

export async function createProcurementRequest(
  payload: CreateProcurementPayload,
): Promise<ProcurementRequest> {
  const response = await apiClient.post<ProcurementRequest>(
    "/workflow/requests",
    payload,
  );
  return response.data;
}

export async function resubmitProcurementRequest(
  id: string,
  payload: CreateProcurementPayload,
): Promise<ProcurementRequest> {
  const response = await apiClient.put<ProcurementRequest>(
    `/workflow/requests/${id}/resubmit`,
    payload,
  );
  return response.data;
}

export async function verifyBudgetAvailability(
  id: string,
  payload: { budgetCode: string; available: boolean; note?: string },
): Promise<ProcurementRequest> {
  const response = await apiClient.post<ProcurementRequest>(
    `/workflow/requests/${id}/budget`,
    payload,
  );
  return response.data;
}

export async function submitReviewDecision(
  id: string,
  payload: { decision: "APPROVE" | "RETURN" | "REJECT"; comment: string },
): Promise<ProcurementRequest> {
  const response = await apiClient.post<ProcurementRequest>(
    `/workflow/requests/${id}/review`,
    payload,
  );
  return response.data;
}

export async function addSupplierQuotation(
  id: string,
  payload: DraftQuotationPayload,
): Promise<ProcurementRequest> {
  const response = await apiClient.post<ProcurementRequest>(
    `/workflow/requests/${id}/quotations`,
    payload,
  );
  return response.data;
}

export async function updateQuotationDraft(
  id: string,
  quotationId: string,
  payload: DraftQuotationPayload,
): Promise<ProcurementRequest> {
  const response = await apiClient.patch<ProcurementRequest>(
    `/workflow/requests/${id}/quotations/${quotationId}/draft`,
    payload,
  );
  return response.data;
}

export async function sendQuotationToApplicant(
  id: string,
  quotationId: string,
): Promise<ProcurementRequest> {
  const response = await apiClient.post<ProcurementRequest>(
    `/workflow/requests/${id}/quotations/${quotationId}/send-to-applicant`,
  );
  return response.data;
}

export async function verifyQuotationDraft(
  id: string,
  quotationId: string,
  payload: VerifyQuotationPayload,
): Promise<ProcurementRequest> {
  const response = await apiClient.patch<ProcurementRequest>(
    `/workflow/requests/${id}/quotations/${quotationId}/verify`,
    payload,
  );
  return response.data;
}

export async function advanceToEvaluation(
  id: string,
): Promise<ProcurementRequest> {
  const response = await apiClient.post<ProcurementRequest>(
    `/workflow/requests/${id}/advance-evaluation`,
  );
  return response.data;
}

export async function submitTechnicalEvaluation(
  id: string,
  quotationId: string,
  payload: Pick<
    TechnicalScore,
    "specs" | "warranty" | "delivery" | "compliance" | "recommended"
  >,
): Promise<ProcurementRequest> {
  const response = await apiClient.post<ProcurementRequest>(
    `/workflow/requests/${id}/quotations/${quotationId}/evaluate`,
    payload,
  );
  return response.data;
}

export async function issuePurchaseOrder(
  id: string,
  payload: { supplierName: string; totalAmount: number; expectedDelivery: string },
): Promise<ProcurementRequest> {
  const response = await apiClient.post<ProcurementRequest>(
    `/workflow/requests/${id}/purchase-order`,
    payload,
  );
  return response.data;
}

export async function submitDeliveryInspection(
  id: string,
  payload: Omit<DeliveryInspectionInfo, "inspectedAt" | "inspectorName">,
): Promise<ProcurementRequest> {
  const response = await apiClient.post<ProcurementRequest>(
    `/workflow/requests/${id}/inspection`,
    payload,
  );
  return response.data;
}

export async function confirmDeliveryArrived(
  id: string,
  payload: { arrived: boolean; notes?: string },
): Promise<ProcurementRequest> {
  const response = await apiClient.post<ProcurementRequest>(
    `/workflow/requests/${id}/confirm-delivery`,
    payload,
  );
  return response.data;
}

export async function addWorkflowComment(
  id: string,
  payload: { message: string; type: "COMMENT" | "TECHNICAL" },
): Promise<ProcurementRequest> {
  const response = await apiClient.post<ProcurementRequest>(
    `/workflow/requests/${id}/comments`,
    payload,
  );
  return response.data;
}
