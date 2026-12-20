import { createContext } from 'react'
import type { AuthUser, LoginResponse, PermissionCode } from '../../../shared/types/auth'

export interface AuthContextValue {
  user: AuthUser | null
  login: (response: LoginResponse) => void
  logout: () => void
  clearMustChangePassword: () => void
  hasPermission: (permission: PermissionCode) => boolean
}

export const AuthContext = createContext<AuthContextValue | null>(null)
