import { describe, expect, it } from 'vitest'
import { mockApi } from './api'

describe('mock checkout API', () => {
  it('returns a successful simulated checkout response', async () => {
    await expect(mockApi.simulateCheckout(false)).resolves.toEqual({
      data: { success: true },
    })
  })

  it('returns the configured payment failure', async () => {
    await expect(mockApi.simulateCheckout(true)).rejects.toThrow(
      'The simulated payment was declined',
    )
  })
})
