import { createContext } from 'react'
import type { AuthUser, LoginResponse, PermissionCode } from '../../../shared/types/auth'

export interface AuthContextValue {
  user: AuthUser | null
  isInitializing: boolean
  login: (response: LoginResponse) => void
  logout: () => Promise<void>
  hasPermission: (permission: PermissionCode) => boolean
}

export const AuthContext = createContext<AuthContextValue | null>(null)
