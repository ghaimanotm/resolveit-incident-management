// Unit tests for the Badge component
import { render, screen } from '@testing-library/react'
import { test, expect } from 'vitest'
import Badge from './Badge.jsx'

test('shows the text and a CSS class based on the value', () => {
  render(<Badge value="In Progress" />)
  const badge = screen.getByText('In Progress')
  expect(badge).toHaveClass('badge', 'badge-in-progress')
})
