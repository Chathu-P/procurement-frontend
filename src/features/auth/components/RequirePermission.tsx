import { Navigate } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useAuth } from '../context/useAuth'
import type { PermissionCode } from '../../../shared/types/auth'

export function RequirePermission({ permission, children }: { permission: PermissionCode; children: ReactNode }) {
  const { hasPermission } = useAuth()
  return hasPermission(permission) ? <>{children}</> : <Navigate to="/403" replace />
}
