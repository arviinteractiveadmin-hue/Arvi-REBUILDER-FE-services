import { describe, expect, it } from 'vitest'
import { defaultTheme } from '../../config/defaults'
import { mapThemeConfig, themeConfigSchema } from './theme'

describe('theme API contract', () => {
  it('accepts the complete frontend theme payload', () => {
    expect(themeConfigSchema.parse(defaultTheme)).toEqual(defaultTheme)
  })

  it('merges partial backend drafts with defaults and supports legacy color keys', () => {
    expect(mapThemeConfig({ primaryColor: '#112233', accentColor: '#445566', headingFont: 'Inter' })).toMatchObject({
      primary: '#112233',
      accent: '#445566',
      secondary: defaultTheme.secondary,
      headingFont: 'Inter',
    })
    expect(mapThemeConfig({})).toEqual(defaultTheme)
  })

  it('rejects malformed values before saving a draft', () => {
    expect(() => themeConfigSchema.parse({ ...defaultTheme, primary: 'orange' })).toThrow()
    expect(() => themeConfigSchema.parse({ ...defaultTheme, unknownToken: '#ffffff' })).toThrow()
  })
})
