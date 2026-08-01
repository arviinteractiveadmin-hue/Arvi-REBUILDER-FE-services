import type { ThemeConfig } from '../types/domain'

export function themeToCssVariables(theme: ThemeConfig): Record<string, string> {
  const shadows = {
    none: 'none',
    soft: '0 8px 24px rgba(22, 32, 29, 0.08)',
    medium: '0 12px 32px rgba(22, 32, 29, 0.14)',
  }
  return {
    '--color-primary': theme.primary,
    '--color-secondary': theme.secondary,
    '--color-accent': theme.accent,
    '--color-sage': theme.sage,
    '--color-navy': theme.navy,
    '--color-terracotta': theme.terracotta,
    '--color-warm-gray': theme.warmGray,
    '--color-background': theme.background,
    '--color-surface': theme.surface,
    '--color-text-primary': theme.textPrimary,
    '--color-text-muted': theme.textMuted,
    '--color-border': theme.border,
    '--color-success': theme.success,
    '--color-warning': theme.warning,
    '--color-error': theme.error,
    '--font-heading': theme.headingFont,
    '--font-body': theme.bodyFont,
    '--font-scale': String(theme.fontScale),
    '--radius-button': `${theme.buttonRadius}px`,
    '--radius-card': `${theme.cardRadius}px`,
    '--radius-input': `${theme.inputRadius}px`,
    '--shadow-card': shadows[theme.shadowLevel],
    '--container-width': `${theme.containerWidth}px`,
  }
}
