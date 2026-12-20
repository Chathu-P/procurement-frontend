import type { PermissionCode } from '../../../../shared/types/auth'

export interface UserRecord {
  id: string
  fullName: string
  email: string
  employeeNumber: string
  designation: string
  department: string
  phone: string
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
