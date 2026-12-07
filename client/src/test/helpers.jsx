// Renders a component inside the router and the auth provider, optionally
// as a signed-in user (the session is read from sessionStorage).
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../auth/AuthContext.jsx'

export const USER = { token: 'test-token', user: { _id: 'u1', name: 'Haimanot Moges', email: 'haimanot@test.com', role: 'user' } }
export const ADMIN = { token: 'admin-token', user: { _id: 'a1', name: 'ResolveIT Admin', email: 'admin@test.com', role: 'admin' } }

export function renderWithProviders (ui, { route = '/', session = null } = {}) {
  if (session) sessionStorage.setItem('jwt', JSON.stringify(session))
  return render(
    <MemoryRouter initialEntries={[route]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>{ui}</AuthProvider>
    </MemoryRouter>
  )
}
