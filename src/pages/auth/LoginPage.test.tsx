import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { useAuthStore } from '../../stores'
import { LoginPage } from './LoginPage'

describe('admin login', () => {
  beforeEach(() => {
    useAuthStore.setState({ admin: null, customer: null })
  })

  it('accepts the documented mock credentials with pasted whitespace', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/admin/login']}>
        <Routes>
          <Route path="/admin/login" element={<LoginPage admin />} />
          <Route path="/admin/dashboard" element={<div>Admin dashboard</div>} />
        </Routes>
      </MemoryRouter>,
    )

    await user.clear(screen.getByLabelText('Email'))
    await user.type(screen.getByLabelText('Email'), ' admin@example.com ')
    await user.clear(screen.getByLabelText('Password'))
    await user.type(screen.getByLabelText('Password'), ' Admin@123 ')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByText('Admin dashboard')).toBeInTheDocument()
    expect(useAuthStore.getState().admin?.email).toBe('admin@example.com')
    expect(useAuthStore.getState().admin?.name).toBe('ARVI Interactive')
  })

  it('provides one-click access to the development admin account', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/admin/login']}>
        <Routes>
          <Route path="/admin/login" element={<LoginPage admin />} />
          <Route path="/admin/dashboard" element={<div>Admin dashboard</div>} />
        </Routes>
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: 'Use demo admin account' }))
    expect(await screen.findByText('Admin dashboard')).toBeInTheDocument()
  })
})
