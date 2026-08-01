import { useEffect, type ReactNode } from 'react'
import { useConfigStore } from '../stores'
import { themeToCssVariables } from '../utils/theme'

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useConfigStore((state) => state.theme)
  const faviconUrl = useConfigStore((state) => state.store.faviconUrl)

  useEffect(() => {
    const root = document.documentElement
    const variables = themeToCssVariables(theme)
    Object.entries(variables).forEach(([key, value]) => root.style.setProperty(key, value))
  }, [theme])

  useEffect(() => {
    if (!faviconUrl) return
    const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
    if (icon) icon.href = faviconUrl
  }, [faviconUrl])

  return children
}
