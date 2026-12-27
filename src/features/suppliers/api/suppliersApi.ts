import { authApiClient } from "../../../shared/api/axiosClient";
import type { PageResponse } from "../../admin/users/types/user";
import type {
  CreateSupplierPayload,
  SupplierRecord,
} from "../types/supplier";

interface BackendSupplierResponse {
  id: number;
  companyName: string;
  businessRegNo: string;
  category: string;
  contactPerson?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  active: boolean;
  createdAt: string;
  updatedAt?: string;
  version?: number;
}

export interface ListSuppliersParams {
  page: number;
  size: number;
  search?: string;
  category?: string;
  active?: boolean;
}

function mapSupplier(data: BackendSupplierResponse): SupplierRecord {
  return {
    id: String(data.id),
    companyName: data.companyName,
    businessRegNo: data.businessRegNo,
    category: data.category,
    contactPerson: data.contactPerson ?? "",
    email: data.email ?? "",
    phone: data.phone ?? "",
    address: data.address ?? "",
    active: data.active,
    createdAt: data.createdAt,
  };
}

export async function listSuppliers(
  params: ListSuppliersParams,
): Promise<PageResponse<SupplierRecord>> {
  const response = await authApiClient.get<PageResponse<BackendSupplierResponse>>(
    "/suppliers",
    {
      params: {
        page: params.page,
        size: params.size,
        search: params.search || undefined,
        category: params.category || undefined,
        active: params.active,
      },
    },
  );
  return {
    ...response.data,
    content: response.data.content.map(mapSupplier),
  };
}

/** Fetches a flat list of active suppliers (e.g., for quotation dropdowns). */
export async function getSuppliers(): Promise<SupplierRecord[]> {
  const page = await listSuppliers({ page: 0, size: 200, active: true });
  return page.content;
}

export async function getSupplierCategories(): Promise<string[]> {
  const response = await authApiClient.get<string[]>("/suppliers/categories");
  return response.data;
}

export async function createSupplier(
  payload: CreateSupplierPayload,
): Promise<SupplierRecord> {
  const response = await authApiClient.post<BackendSupplierResponse>(
    "/suppliers",
    payload,
  );
  return mapSupplier(response.data);
}

export async function updateSupplier(
  id: string,
  payload: Partial<CreateSupplierPayload>,
): Promise<SupplierRecord> {
  const response = await authApiClient.patch<BackendSupplierResponse>(
    `/suppliers/${id}`,
    payload,
  );
  return mapSupplier(response.data);
}

export async function updateSupplierStatus(
  id: string,
  active: boolean,
): Promise<SupplierRecord> {
  const response = await authApiClient.patch<BackendSupplierResponse>(
    `/suppliers/${id}/status`,
    { active },
  );
  return mapSupplier(response.data);
}

export async function deactivateSupplier(id: string): Promise<void> {
  await authApiClient.delete(`/suppliers/${id}`);
}
