// Unit tests for the authenticated navigation bar
import { screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import Menu from './Menu.jsx'
import { ADMIN, USER, renderWithProviders } from '../test/helpers.jsx'

describe('Menu', () => {
  test('signed out: shows Sign In and Sign Up, no profile link', () => {
    renderWithProviders(<Menu />)
    expect(screen.getByRole('link', { name: 'Sign In' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Sign Up' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'My Profile' })).not.toBeInTheDocument()
  })

  test('signed in: shows the user name, My Profile and Sign Out', () => {
    renderWithProviders(<Menu />, { session: USER })
    expect(screen.getByText('Haimanot Moges')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'My Profile' })).toHaveAttribute('href', '/profile/u1')
    expect(screen.getByRole('button', { name: 'Sign Out' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Users' })).not.toBeInTheDocument()
  })

  test('admin: also sees the Users link', () => {
    renderWithProviders(<Menu />, { session: ADMIN })
    expect(screen.getByRole('link', { name: 'Users' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'All Incidents' })).toBeInTheDocument()
  })

  test('marks the current page as active', () => {
    renderWithProviders(<Menu />, { route: '/signin' })
    expect(screen.getByRole('link', { name: 'Sign In' })).toHaveAttribute('aria-current', 'page')
  })
})
