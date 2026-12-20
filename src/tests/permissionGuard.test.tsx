import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthContext } from '../features/auth/context/authContextInstance'
import { RequirePermission } from '../features/auth/components/RequirePermission'
import { RequirePermissions } from '../features/auth/components/RequirePermissions'
import type { AuthUser } from '../shared/types/auth'

const user: AuthUser = {
  id: '1',
  fullName: 'Test User',
  email: 'test@university.edu',
  mustChangePassword: false,
  permissions: ['USER_VIEW'],
}

test('permission guard hides content without permission', () => {
  render(
    <AuthContext.Provider value={{ user, login: () => undefined, logout: () => undefined, clearMustChangePassword: () => undefined, hasPermission: (permission) => user.permissions.includes(permission) }}>
      <MemoryRouter initialEntries={['/private']}>
        <Routes>
          <Route path="/private" element={<RequirePermission permission="USER_CREATE"><div>Private content</div></RequirePermission>} />
          <Route path="/403" element={<div>Forbidden</div>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  )
  expect(screen.getByText('Forbidden')).toBeInTheDocument()
})

test('create-user guard requires both user creation and permission assignment', () => {
  render(
    <AuthContext.Provider value={{ user, login: () => undefined, logout: () => undefined, clearMustChangePassword: () => undefined, hasPermission: (permission) => user.permissions.includes(permission) }}>
      <MemoryRouter initialEntries={['/private']}>
        <Routes>
          <Route path="/private" element={<RequirePermissions permissions={['USER_CREATE', 'PERMISSION_ASSIGN']}><div>Create user</div></RequirePermissions>} />
          <Route path="/403" element={<div>Forbidden</div>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  )
  expect(screen.getByText('Forbidden')).toBeInTheDocument()
})
