import { describe, expect, it } from 'vitest'
import { defaultTheme } from '../config/defaults'
import { themeToCssVariables } from './theme'

describe('theme token generation', () => {
  it('maps the semantic configuration to CSS custom properties', () => {
    const tokens = themeToCssVariables({ ...defaultTheme, primary: '#123456', cardRadius: 8 })
    expect(tokens['--color-primary']).toBe('#123456')
    expect(tokens['--radius-card']).toBe('8px')
    expect(tokens['--font-heading']).toBe(defaultTheme.headingFont)
    expect(tokens['--color-accent']).toBe('#C65D3A')
    expect(tokens['--color-sage']).toBe('#6E7F6A')
    expect(tokens['--color-navy']).toBe('#1E3A5F')
  })
})
