import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { beforeEach, describe, expect, it } from 'vitest'
import { defaultTheme } from '../config/defaults'
import { useAuthStore, useConfigStore } from '../stores'
import { AdminLayout } from './AdminLayout'

describe('AdminLayout theme isolation', () => {
  beforeEach(() => {
    useAuthStore.setState({
      admin: { id: 'admin-1', name: 'ARVI Interactive', email: 'admin@example.com', storeId: 'store-1', roles: ['STORE_ADMIN'], permissions: ['store.read'] },
    })
    useConfigStore.setState({
      theme: {
        ...defaultTheme,
        primary: '#ff00ff',
        background: '#000000',
        textPrimary: '#00ff00',
        headingFont: 'Comic Sans MS',
        buttonRadius: 40,
      },
    })
  })

  it('keeps the fixed ARVI admin identity and design tokens', () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const { container } = render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/admin/dashboard']}>
          <Routes>
            <Route path="/admin" element={<AdminLayout />}>
              <Route path="dashboard" element={<div>Dashboard content</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    )

    expect(screen.getAllByText('ARVI INTERACTIVE').length).toBeGreaterThan(0)
    const adminSurface = container.querySelector<HTMLElement>('[data-theme-scope="admin"]')
    expect(adminSurface?.style.getPropertyValue('--color-primary')).toBe('#0B0B0C')
    expect(adminSurface?.style.getPropertyValue('--color-accent')).toBe('#FF4F0A')
    expect(adminSurface?.style.getPropertyValue('--color-background')).toBe('#F8F5F1')
    expect(adminSurface?.style.getPropertyValue('--font-heading')).toBe('"Arial Black", Arial, sans-serif')
    expect(adminSurface?.style.getPropertyValue('--radius-button')).toBe('6px')
  })
})
