import { Navigate } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useAuth } from '../context/useAuth'
import type { PermissionCode } from '../../../shared/types/auth'

interface RequirePermissionsProps {
  permissions: readonly PermissionCode[]
  children: ReactNode
}

export function RequirePermissions({ permissions, children }: RequirePermissionsProps) {
  const { hasPermission } = useAuth()
  const allowed = permissions.every(hasPermission)
  return allowed ? <>{children}</> : <Navigate to="/403" replace />
}
