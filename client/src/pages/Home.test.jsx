// Unit tests for the landing page (the API module is mocked)
import { screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import Home from './Home.jsx'
import { USER, renderWithProviders } from '../test/helpers.jsx'

vi.mock('../api/api.js', () => ({
  getStats: vi.fn().mockResolvedValue({
    total: 6, open: 3, inProgress: 1, resolved: 2, resolutionRate: 33,
    byCategory: { IT: 3, Security: 1 },
    recentlyResolved: [{ _id: 'i1', title: 'Printer jammed on floor 3', category: 'IT', updated: '2026-12-06' }]
  }),
  listIncidents: vi.fn().mockResolvedValue([{ _id: 'i9', title: 'Wi-Fi drops in Library', priority: 'High', status: 'Open' }])
}))

describe('Home page', () => {
  test('shows the site name, the logo and the public statistics', async () => {
    renderWithProviders(<Home />)
    expect(screen.getByRole('heading', { level: 1, name: 'Report it. Track it. Resolve it.' })).toBeInTheDocument()
    expect(screen.getByAltText('Team ResolveIT logo')).toBeInTheDocument()
    expect(await screen.findByText('33%')).toBeInTheDocument()
    expect(screen.getByText('Printer jammed on floor 3')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /get started/i })).toHaveAttribute('href', '/signup')
  })

  test('signed in: welcomes the user and lists their incidents', async () => {
    renderWithProviders(<Home />, { session: USER })
    expect(await screen.findByText('Welcome back, Haimanot Moges')).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: 'Wi-Fi drops in Library' })).toHaveAttribute('href', '/incidents/i9')
  })
})
