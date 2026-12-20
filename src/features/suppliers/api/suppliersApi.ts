import { apiClient } from "../../../shared/api/axiosClient";
import type {
  CreateSupplierPayload,
  SupplierRecord,
} from "../types/supplier";

export async function getSuppliers(): Promise<SupplierRecord[]> {
  const response = await apiClient.get<SupplierRecord[]>("/suppliers");
  return response.data;
}

export async function createSupplier(
  payload: CreateSupplierPayload,
): Promise<SupplierRecord> {
  const response = await apiClient.post<SupplierRecord>("/suppliers", payload);
  return response.data;
}

export async function updateSupplier(
  id: string,
  payload: Partial<CreateSupplierPayload>,
): Promise<SupplierRecord> {
  const response = await apiClient.patch<SupplierRecord>(
    `/suppliers/${id}`,
    payload,
  );
  return response.data;
}
