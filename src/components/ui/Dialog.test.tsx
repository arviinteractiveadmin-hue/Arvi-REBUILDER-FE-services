import { useState } from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Button, Modal } from '.'

function DialogHarness() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open editor</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Edit product">
        <input aria-label="Product name" />
        <Button>Save product</Button>
      </Modal>
    </>
  )
}

describe('Modal accessibility', () => {
  it('contains keyboard focus, closes with Escape, and restores the trigger focus', async () => {
    const user = userEvent.setup()
    render(<DialogHarness />)

    const trigger = screen.getByRole('button', { name: 'Open editor' })
    await user.click(trigger)

    const dialog = screen.getByRole('dialog', { name: 'Edit product' })
    const close = screen.getByRole('button', { name: 'Close' })
    await waitFor(() => expect(close).toHaveFocus())
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(document.body).toHaveStyle({ overflow: 'hidden' })

    await user.tab({ shift: true })
    expect(screen.getByRole('button', { name: 'Save product' })).toHaveFocus()
    await user.tab()
    expect(close).toHaveFocus()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
    expect(document.body).not.toHaveStyle({ overflow: 'hidden' })
  })
})
