import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { useAuthStore } from '../stores'
import { CustomerRoute } from './RouteGuards'

describe('CustomerRoute', () => {
  beforeEach(() => useAuthStore.setState({ customer: null }))

  it('redirects signed-out customers to login', () => {
    render(<MemoryRouter initialEntries={['/account']}><Routes><Route element={<CustomerRoute />}><Route path="/account" element={<div>Account</div>} /></Route><Route path="/login" element={<div>Login</div>} /></Routes></MemoryRouter>)
    expect(screen.getByText('Login')).toBeInTheDocument()
  })

  it('renders protected content for a signed-in customer', () => {
    useAuthStore.setState({ customer: { id: 'c1', name: 'Maya', email: 'customer@example.com' } })
    render(<MemoryRouter initialEntries={['/account']}><Routes><Route element={<CustomerRoute />}><Route path="/account" element={<div>Account</div>} /></Route><Route path="/login" element={<div>Login</div>} /></Routes></MemoryRouter>)
    expect(screen.getByText('Account')).toBeInTheDocument()
  })
})
