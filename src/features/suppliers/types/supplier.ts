export interface SupplierRecord {
  id: string;
  companyName: string;
  businessRegNo: string;
  category: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  active?: boolean;
  createdAt: string;
}

export interface CreateSupplierPayload {
  companyName: string;
  businessRegNo: string;
  category: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
}
