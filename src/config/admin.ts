import type { CSSProperties } from 'react'

export const adminIdentity = {
  name: 'ARVI Interactive',
  displayName: 'ARVI INTERACTIVE',
  compactName: 'ARVI',
} as const

export const adminThemeVariables = {
  '--color-primary': '#0B0B0C',
  '--color-secondary': '#FF4F0A',
  '--color-accent': '#FF4F0A',
  '--color-sage': '#817B76',
  '--color-navy': '#1D1D1F',
  '--color-terracotta': '#D94A12',
  '--color-warm-gray': '#E8E1DB',
  '--color-background': '#F8F5F1',
  '--color-surface': '#FFFFFF',
  '--color-text-primary': '#0B0B0C',
  '--color-text-muted': '#6F6964',
  '--color-border': '#DED7D1',
  '--color-success': '#16794B',
  '--color-warning': '#B65A12',
  '--color-error': '#B83228',
  '--font-heading': '"Arial Black", Arial, sans-serif',
  '--font-body': 'Arial, ui-sans-serif, system-ui, sans-serif',
  '--font-scale': '1',
  '--radius-button': '6px',
  '--radius-card': '8px',
  '--radius-input': '6px',
  '--shadow-card': '0 12px 32px rgba(11, 11, 12, 0.14)',
  '--container-width': '1360px',
} as CSSProperties
