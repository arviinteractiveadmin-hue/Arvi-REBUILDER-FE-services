import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { OfflineNotice, RouteExperience } from './RouteExperience'

describe('Route experience', () => {
  it('updates the document title, announces navigation, and focuses main content', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/products']}>
        <RouteExperience />
        <Link to="/cart">Cart</Link>
        <Routes>
          <Route path="*" element={<main id="main-content" tabIndex={-1}>Route content</main>} />
        </Routes>
      </MemoryRouter>,
    )

    await waitFor(() => expect(document.title).toBe('Products | Arden & Row'))
    expect(screen.getByText('Products page loaded')).toHaveAttribute('aria-live', 'polite')

    await user.click(screen.getByRole('link', { name: 'Cart' }))
    await waitFor(() => expect(document.title).toBe('Shopping bag | Arden & Row'))
    await waitFor(() => expect(screen.getByRole('main')).toHaveFocus())
  })

  it('shows actionable status when the browser goes offline', async () => {
    render(<OfflineNotice />)
    fireEvent(window, new Event('offline'))

    expect(await screen.findByRole('status')).toHaveTextContent('You are offline')
    fireEvent(window, new Event('online'))
    await waitFor(() => expect(screen.queryByRole('status')).not.toBeInTheDocument())
  })

  it('uses the fixed ARVI identity for admin document titles', async () => {
    render(
      <MemoryRouter initialEntries={['/admin/theme']}>
        <RouteExperience />
        <main id="main-content" tabIndex={-1}>Admin content</main>
      </MemoryRouter>,
    )

    await waitFor(() => expect(document.title).toBe('Theme | ARVI INTERACTIVE'))
  })
})
