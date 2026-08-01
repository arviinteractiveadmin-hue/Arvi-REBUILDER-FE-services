import { useEffect, useState, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { apiMode, getApiErrorMessage, storeSlug } from '../services/api/client'
import { storefrontApi } from '../services/api/storefront'
import { authApi } from '../services/api/auth'
import { useAuthStore, useConfigStore } from '../stores'

export function ApiBootstrap({ children }: { children: ReactNode }) {
  const syncStore = useConfigStore((state) => state.syncStore)
  const setRemoteSession = useAuthStore((state) => state.setRemoteSession)
  const admin = useAuthStore((state) => state.admin)
  const customer = useAuthStore((state) => state.customer)
  const sessionExpiresAt = useAuthStore((state) => state.sessionExpiresAt)
  const [now, setNow] = useState(Date.now)
  const hasFreshSession = Boolean(admin || customer) && Boolean(sessionExpiresAt && sessionExpiresAt > now)
  const storeQuery = useQuery({
    queryKey: ['storefront', storeSlug, 'config', 'store'],
    queryFn: () => storefrontApi.getStoreConfig(storeSlug),
    enabled: apiMode === 'remote',
    staleTime: 60_000,
    retry: 1,
  })
  const sessionQuery = useQuery({
    queryKey: ['auth', 'session'],
    queryFn: authApi.restoreSession,
    enabled: apiMode === 'remote' && sessionExpiresAt !== 0 && !hasFreshSession,
    retry: false,
  })

  useEffect(() => {
    if (!sessionExpiresAt || sessionExpiresAt <= now) return
    const timer = window.setTimeout(() => setNow(Date.now()), sessionExpiresAt - now + 50)
    return () => window.clearTimeout(timer)
  }, [now, sessionExpiresAt])

  useEffect(() => {
    if (storeQuery.data) syncStore(storeQuery.data)
  }, [storeQuery.data, syncStore])

  useEffect(() => {
    if (sessionQuery.data !== undefined) setRemoteSession(sessionQuery.data)
  }, [sessionQuery.data, sessionQuery.dataUpdatedAt, setRemoteSession])

  return (
    <>
      {apiMode === 'remote' && storeQuery.isError && (
        <div
          className="fixed inset-x-0 bottom-0 z-[90] bg-[var(--color-warning)] px-4 py-2 text-center text-sm font-semibold text-white"
          role="status"
        >
          Live API unavailable: {getApiErrorMessage(storeQuery.error)} Showing browser-local demo data.
        </div>
      )}
      {children}
    </>
  )
}
