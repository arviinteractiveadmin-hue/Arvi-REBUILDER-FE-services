import { z } from 'zod'
import { defaultTheme } from '../../config/defaults'
import type { ThemeConfig } from '../../types/domain'
import { apiClient, apiMutation } from './client'

const hexColor = z.string().regex(/^#[0-9a-f]{6}$/i)

export const themeConfigSchema = z.object({
  primary: hexColor,
  secondary: hexColor,
  accent: hexColor,
  sage: hexColor,
  navy: hexColor,
  terracotta: hexColor,
  warmGray: hexColor,
  background: hexColor,
  surface: hexColor,
  textPrimary: hexColor,
  textMuted: hexColor,
  border: hexColor,
  success: hexColor,
  warning: hexColor,
  error: hexColor,
  headingFont: z.string().trim().min(1).max(200),
  bodyFont: z.string().trim().min(1).max(200),
  fontScale: z.number().min(0.9).max(1.15),
  buttonStyle: z.enum(['solid', 'outline']),
  buttonRadius: z.number().int().min(0).max(20),
  cardRadius: z.number().int().min(0).max(16),
  inputRadius: z.number().int().min(0).max(20),
  shadowLevel: z.enum(['none', 'soft', 'medium']),
  containerWidth: z.number().int().min(960).max(1920),
  productCardStyle: z.enum(['minimal', 'bordered', 'elevated']),
  headerStyle: z.enum(['classic', 'centered', 'compact']),
  footerStyle: z.enum(['columns', 'minimal']),
}).strict()

type ApiEnvelope<T> = {
  data: T
  message?: string
  meta?: { page: number; pageSize: number; total: number }
}

export type ThemeDraft = {
  resource: 'theme'
  data: Record<string, unknown>
  currentVersion: number
  updatedAt: string | null
}

export type ThemeVersion = {
  id: string
  version: number
  action: 'PUBLISH' | 'ROLLBACK'
  data: Record<string, unknown>
  sourceVersionId: string | null
  createdById: string | null
  createdAt: string
}

export function mapThemeConfig(data: Record<string, unknown>): ThemeConfig {
  const { primaryColor, accentColor, ...currentData } = data
  const normalized = { ...currentData }
  if (normalized.primary === undefined && primaryColor !== undefined) normalized.primary = primaryColor
  if (normalized.accent === undefined && accentColor !== undefined) normalized.accent = accentColor
  const parsed = themeConfigSchema.partial().safeParse(normalized)
  return parsed.success ? { ...defaultTheme, ...parsed.data } : defaultTheme
}

export const themeApi = {
  async getDraft() {
    const response = await apiClient.get<ApiEnvelope<ThemeDraft>>('/admin/config/theme/draft')
    return response.data.data
  },

  async saveDraft(theme: ThemeConfig) {
    const data = themeConfigSchema.parse(theme)
    const response = await apiMutation<ApiEnvelope<ThemeDraft>>('put', '/admin/config/theme/draft', { data })
    return response.data.data
  },

  async publish() {
    const response = await apiMutation<ApiEnvelope<ThemeVersion>>('post', '/admin/config/theme/publish', {})
    return response.data.data
  },

  async versions(page = 1, pageSize = 20) {
    const response = await apiClient.get<ApiEnvelope<ThemeVersion[]>>('/admin/config/theme/versions', {
      params: { page, pageSize },
    })
    return {
      items: response.data.data,
      meta: response.data.meta ?? { page, pageSize, total: response.data.data.length },
    }
  },

  async rollback(versionId: string) {
    const response = await apiMutation<ApiEnvelope<ThemeVersion>>(
      'post',
      `/admin/config/theme/rollback/${encodeURIComponent(versionId)}`,
      {},
    )
    return response.data.data
  },
}
