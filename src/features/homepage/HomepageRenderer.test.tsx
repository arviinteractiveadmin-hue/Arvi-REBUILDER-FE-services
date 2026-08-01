import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import type { HomepageSection } from '../../types/domain'
import { HomepageRenderer } from './HomepageRenderer'

describe('HomepageRenderer', () => {
  it('renders visible sections in configuration order and skips hidden sections', () => {
    const sections: HomepageSection[] = [
      { id: 'hidden', type: 'text', title: 'Hidden content', visible: false, sortOrder: 0 },
      { id: 'second', type: 'text', title: 'Second section', visible: true, sortOrder: 2 },
      { id: 'first', type: 'text', title: 'First section', visible: true, sortOrder: 1 },
    ]
    render(<MemoryRouter><HomepageRenderer sections={sections} /></MemoryRouter>)
    const headings = screen.getAllByRole('heading').map((heading) => heading.textContent)
    expect(headings).toEqual(['First section', 'Second section'])
    expect(screen.queryByText('Hidden content')).not.toBeInTheDocument()
  })
})
