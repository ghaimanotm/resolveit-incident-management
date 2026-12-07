// Unit tests for the client-side form validation helpers
import { describe, expect, test } from 'vitest'
import { initials, validateIncident, validateSignin, validateSignup } from './validate.js'

describe('validateSignin', () => {
  test('requires email and password', () => {
    expect(validateSignin({ email: '', password: '' })).toEqual({ email: 'Email is required', password: 'Password is required' })
  })
  test('rejects an invalid email', () => {
    expect(validateSignin({ email: 'not-an-email', password: 'x' }).email).toBe('Enter a valid email address')
  })
  test('accepts valid input', () => {
    expect(validateSignin({ email: 'a@b.com', password: 'secret' })).toEqual({})
  })
})

describe('validateSignup', () => {
  test('requires a name and a 6+ character password', () => {
    const errors = validateSignup({ name: ' ', email: 'a@b.com', password: '123' })
    expect(errors.name).toBe('Full name is required')
    expect(errors.password).toBe('Password must be at least 6 characters')
  })
})

describe('validateIncident', () => {
  test('requires title and description, max 120 characters', () => {
    expect(validateIncident({ title: '', description: '' })).toEqual({ title: 'Title is required', description: 'Description is required' })
    expect(validateIncident({ title: 'x'.repeat(121), description: 'd' }).title).toMatch(/120/)
  })
})

describe('initials', () => {
  test('builds avatar initials from a name', () => {
    expect(initials('Haimanot Moges')).toBe('HM')
    expect(initials('Admin')).toBe('A')
  })
})
