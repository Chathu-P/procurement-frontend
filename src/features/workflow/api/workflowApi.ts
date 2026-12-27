import { isAxiosError } from "axios";
import { apiClient, authApiClient } from "../../../shared/api/axiosClient";
import type {
  CreateProcurementPayload,
  DeliveryInspectionInfo,
  DraftQuotationPayload,
  ProcurementLineItem,
  ProcurementPhaseNumber,
  ProcurementRequest,
  ReviewDecision,
  TechnicalScore,
  VerifyQuotationPayload,
  WorkflowComment,
} from "../types/workflow";

interface WorkflowRequestDto
  extends Omit<
    ProcurementRequest,
    "id" | "phase" | "deadline" | "items" | "comments" | "quotations"
  > {
  id: number | string;
  phase: number;
  deadline?: string | null;
  items: Array<Omit<ProcurementLineItem, "id"> & { id: number | string }>;
  comments: Array<Omit<WorkflowComment, "id"> & { id: number | string }>;
  quotations?: ProcurementRequest["quotations"];
}

interface WorkflowApiError {
  message?: string;
  fieldErrors?: Record<string, string>;
}

function mapWorkflowRequest(request: WorkflowRequestDto): ProcurementRequest {
  return {
    ...request,
    id: String(request.id),
    phase: request.phase as ProcurementPhaseNumber,
    deadline: request.deadline ?? undefined,
    items: request.items.map((item) => ({ ...item, id: String(item.id) })),
    comments: request.comments.map((comment) => ({
      ...comment,
      id: String(comment.id),
    })),
    quotations: request.quotations ?? [],
  };
}

export function workflowErrorMessage(error: unknown, fallback: string): string {
  if (!isAxiosError<WorkflowApiError>(error)) {
    return error instanceof Error ? error.message : fallback;
  }

  const body = error.response?.data;
  const fieldMessages = body?.fieldErrors
    ? Object.entries(body.fieldErrors).map(([field, message]) => `${field}: ${message}`)
    : [];
  return fieldMessages.length
    ? fieldMessages.join("; ")
    : body?.message || fallback;
}

export async function getWorkflowRequests(): Promise<ProcurementRequest[]> {
  const response = await authApiClient.get<WorkflowRequestDto[]>("/workflow/requests");
  return response.data.map(mapWorkflowRequest);
}

export async function createProcurementRequest(
  payload: CreateProcurementPayload,
): Promise<ProcurementRequest> {
  const response = await authApiClient.post<WorkflowRequestDto>(
    "/workflow/requests",
    payload,
  );
  return mapWorkflowRequest(response.data);
}

export async function verifyBudgetAvailability(
  id: string,
  payload: { budgetCode: string; available: boolean; note?: string },
): Promise<ProcurementRequest> {
  const response = await authApiClient.post<WorkflowRequestDto>(
    `/workflow/requests/${id}/budget`,
    payload,
  );
  return mapWorkflowRequest(response.data);
}

export async function submitReviewDecision(
  id: string,
  payload: { decision: ReviewDecision; comment: string },
): Promise<ProcurementRequest> {
  const response = await authApiClient.post<WorkflowRequestDto>(
    `/workflow/requests/${id}/review`,
    payload,
  );
  return mapWorkflowRequest(response.data);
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

export async function submitQuotationForVerification(
  id: string,
  quotationId: string,
): Promise<ProcurementRequest> {
  const response = await apiClient.post<ProcurementRequest>(
    `/workflow/requests/${id}/quotations/${quotationId}/submit-for-verification`,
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

export async function submitAcceptanceReport(
  id: string,
  payload: { acceptanceDate: string; notes?: string },
): Promise<ProcurementRequest> {
  const response = await apiClient.post<ProcurementRequest>(
    `/workflow/requests/${id}/acceptance`,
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
