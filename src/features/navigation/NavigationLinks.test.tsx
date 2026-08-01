import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { defaultNavigation } from '../../config/defaults'
import { NavigationLinks } from './NavigationLinks'

describe('NavigationLinks', () => {
  it('renders enabled configured links and nested items', () => {
    render(<MemoryRouter><nav><NavigationLinks items={defaultNavigation[0].items} /></nav></MemoryRouter>)
    expect(screen.getByRole('link', { name: 'Shop' })).toHaveAttribute('href', '/products')
    expect(screen.getByRole('link', { name: 'Technology' })).toHaveAttribute('href', '/categories/technology')
  })
})
