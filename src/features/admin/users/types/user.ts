import type { PermissionCode, RoleCode } from '../../../../shared/types/auth'

export interface UserRecord {
  id: string
  fullName: string
  email: string
  employeeNumber: string
  designation: string
  department: string
  phone: string
  /** Role label (users.role_id). Access comes from `permissions`, not from the role. */
  role: RoleCode | null
  status: 'ACTIVE' | 'SUSPENDED' | 'SETUP_PENDING'
  permissions: PermissionCode[]
  credentialStatus: 'SETUP_PENDING' | 'ACTIVE' | 'EXPIRED'
}

export interface PageResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}
