// Unit tests for the Sign In page (the API module is mocked)
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import Signin from './Signin.jsx'
import { renderWithProviders } from '../test/helpers.jsx'
import * as api from '../api/api.js'

vi.mock('../api/api.js', () => ({ signin: vi.fn() }))

describe('Signin page', () => {
  beforeEach(() => vi.clearAllMocks())

  test('shows validation errors and does not call the API when fields are empty', async () => {
    renderWithProviders(<Signin />, { route: '/signin' })
    await userEvent.click(screen.getByRole('button', { name: 'Sign In' }))
    expect(await screen.findByText('Email is required')).toBeInTheDocument()
    expect(screen.getByText('Password is required')).toBeInTheDocument()
    expect(api.signin).not.toHaveBeenCalled()
  })

  test('calls the API with the typed credentials', async () => {
    api.signin.mockResolvedValue({ token: 't', user: { _id: 'u1', name: 'Test', role: 'user' } })
    renderWithProviders(<Signin />, { route: '/signin' })
    await userEvent.type(screen.getByLabelText('Email'), 'user@test.com')
    await userEvent.type(screen.getByLabelText('Password'), 'secret123')
    await userEvent.click(screen.getByRole('button', { name: 'Sign In' }))
    expect(api.signin).toHaveBeenCalledWith({ email: 'user@test.com', password: 'secret123' })
  })

  test('shows the server error message when sign-in fails', async () => {
    api.signin.mockRejectedValue(new Error('Email and password do not match'))
    renderWithProviders(<Signin />, { route: '/signin' })
    await userEvent.type(screen.getByLabelText('Email'), 'user@test.com')
    await userEvent.type(screen.getByLabelText('Password'), 'wrong')
    await userEvent.click(screen.getByRole('button', { name: 'Sign In' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Email and password do not match')
  })
})
