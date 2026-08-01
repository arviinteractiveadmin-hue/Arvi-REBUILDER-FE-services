import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Building2, ChevronLeft, ChevronRight, Plus, Settings } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge, Button, ErrorState, Input, Modal, PageHeader, SearchInput, Select, Spinner, Switch, Textarea } from '../../components/ui'
import { defaultStoreConfig } from '../../config/defaults'
import { emptyStoreForm, storeFormFieldForApiPath, storeFormSchema, storeFormToPayload, type StoreFormValues } from '../../features/stores/storeForm'
import { apiMode, getApiErrorMessage, getApiFieldErrors, getApiStatus } from '../../services/api/client'
import { mapAdminStoreToConfig, storesApi, type StoreListParams, type StoreSort, type StoreStatus } from '../../services/api/stores'
import { useAuthStore, useConfigStore } from '../../stores'

const pageSize = 20
const statuses: Array<{ value: '' | StoreStatus; label: string }> = [
  { value: '', label: 'All statuses' }, { value: 'PENDING', label: 'Pending' },
  { value: 'ACTIVE', label: 'Active' }, { value: 'INACTIVE', label: 'Inactive' },
  { value: 'SUSPENDED', label: 'Suspended' },
]

export function StoresPage() {
  const queryClient = useQueryClient()
  const admin = useAuthStore((state) => state.admin)
  const { store: activeStore, stores: localStores, selectStore, createStore, syncStore } = useConfigStore()
  const [search, setSearch] = useState('')
  const deferredSearch = useDeferredValue(search.trim())
  const [status, setStatus] = useState<'' | StoreStatus>('')
  const [sort, setSort] = useState<StoreSort>('newest')
  const [page, setPage] = useState(1)
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] = useState('')
  // Keep the action available to signed-in administrators and let the API enforce
  // the platform-level SUPER_ADMIN requirement with an authoritative 403.
  const canCreate = apiMode === 'mock' || Boolean(admin)
  const form = useForm<StoreFormValues>({ resolver: zodResolver(storeFormSchema), defaultValues: emptyStoreForm })
  const createMaintenanceMode = useWatch({ control: form.control, name: 'maintenanceMode' })

  const params: StoreListParams = { search: deferredSearch || undefined, status: status || undefined, sort, page, pageSize }
  const listQuery = useQuery({
    queryKey: ['admin', 'stores', params],
    queryFn: () => storesApi.list(params),
    enabled: apiMode === 'remote',
    placeholderData: (previous) => previous,
  })

  const localResult = useMemo(() => {
    const filtered = localStores.filter((item) => {
      const matchesSearch = !deferredSearch || `${item.name} ${item.slug} ${item.contactEmail}`.toLowerCase().includes(deferredSearch.toLowerCase())
      const itemStatus: StoreStatus = item.status === 'open' ? 'ACTIVE' : 'INACTIVE'
      return matchesSearch && (!status || status === itemStatus)
    })
    const sorted = [...filtered].sort((a, b) => {
      if (sort === 'name_asc') return a.name.localeCompare(b.name)
      if (sort === 'name_desc') return b.name.localeCompare(a.name)
      return 0
    })
    return { items: sorted.slice((page - 1) * pageSize, page * pageSize), total: sorted.length }
  }, [deferredSearch, localStores, page, sort, status])

  const serverItems = useMemo(() => listQuery.data?.items ?? [], [listQuery.data?.items])
  const rows = apiMode === 'remote'
    ? serverItems.map((item) => ({ config: mapAdminStoreToConfig(item), status: item.status }))
    : localResult.items.map((item) => ({ config: item, status: item.status === 'open' ? 'ACTIVE' as const : 'INACTIVE' as const }))
  const total = apiMode === 'remote' ? (listQuery.data?.meta.total ?? 0) : localResult.total
  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  useEffect(() => {
    if (apiMode === 'remote') serverItems.forEach((item) => syncStore(mapAdminStoreToConfig(item)))
  }, [serverItems, syncStore])

  const createMutation = useMutation({
    mutationFn: (values: StoreFormValues) => storesApi.create(storeFormToPayload(values)),
    onSuccess: async (created) => {
      syncStore(mapAdminStoreToConfig(created))
      await queryClient.invalidateQueries({ queryKey: ['admin', 'stores'] })
      closeCreate()
    },
    onError: (error: unknown) => {
      setCreateError(getApiStatus(error) === 403 ? 'You do not have permission to create stores.' : getApiErrorMessage(error))
      for (const [path, message] of Object.entries(getApiFieldErrors(error))) {
        const field = storeFormFieldForApiPath(path)
        if (field) form.setError(field, { message })
      }
    },
  })

  function closeCreate() {
    setCreating(false)
    setCreateError('')
    form.reset(emptyStoreForm)
  }

  function submitCreate(values: StoreFormValues) {
    if (apiMode === 'remote') {
      createMutation.mutate(values)
      return
    }
    const payload = storeFormToPayload(values)
    const slug = payload.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    createStore({
      ...defaultStoreConfig,
      id: crypto.randomUUID(),
      slug,
      name: payload.name,
      description: payload.description ?? '',
      logoText: payload.logoText,
      ...(payload.logoUrl ? { logoUrl: payload.logoUrl } : {}),
      ...(payload.faviconUrl ? { faviconUrl: payload.faviconUrl } : {}),
      contactEmail: payload.email ?? '',
      supportPhone: payload.supportPhone ?? '',
      currency: payload.currency,
      language: payload.language,
      timezone: payload.timezone,
      country: payload.country,
      socialLinks: payload.socialLinks ?? {},
      status: payload.status === 'ACTIVE' ? 'open' : 'closed',
      maintenanceMode: payload.maintenanceMode,
    })
    closeCreate()
  }

  function selectForSettings(id: string) {
    const item = rows.find((candidate) => candidate.config.id === id)?.config
    if (item) {
      syncStore(item)
      selectStore(item.id)
    }
  }

  return (
    <div className="max-w-6xl">
      <PageHeader
        eyebrow="TENANCY"
        title="Stores"
        description="Select a storefront to manage its identity, catalogue, content, and operations."
        actions={canCreate ? <Button onClick={() => setCreating(true)}><Plus className="size-4" /> Create store</Button> : undefined}
      />

      <div className="mt-6 grid gap-3 border-b border-[var(--color-border)] pb-5 md:grid-cols-[minmax(220px,1fr)_190px_190px]">
        <SearchInput value={search} onChange={(value) => { setSearch(value); setPage(1) }} placeholder="Search stores" />
        <Select aria-label="Filter by status" value={status} onChange={(event) => { setStatus(event.target.value as '' | StoreStatus); setPage(1) }}>{statuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</Select>
        <Select aria-label="Sort stores" value={sort} onChange={(event) => { setSort(event.target.value as StoreSort); setPage(1) }}><option value="newest">Newest</option><option value="oldest">Oldest</option><option value="name_asc">Name A-Z</option><option value="name_desc">Name Z-A</option></Select>
      </div>

      {apiMode === 'remote' && listQuery.isLoading ? <div className="grid min-h-64 place-items-center"><Spinner label="Loading stores" /></div> : apiMode === 'remote' && listQuery.isError ? (
        <div className="mt-6"><ErrorState title={getApiStatus(listQuery.error) === 403 ? 'Insufficient permission' : getApiStatus(listQuery.error) === 404 ? 'Stores unavailable' : 'Unable to load stores'} description={getApiErrorMessage(listQuery.error)} retry={() => void listQuery.refetch()} /></div>
      ) : (
        <>
          <div className="mt-6 overflow-x-auto border border-[var(--color-border)] bg-white">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-[var(--color-border)] bg-black/3 text-xs uppercase text-[var(--color-text-muted)]"><tr><th className="px-4 py-3 font-semibold">Store</th><th className="px-4 py-3 font-semibold">Slug</th><th className="px-4 py-3 font-semibold">Market</th><th className="px-4 py-3 font-semibold">Status</th><th className="px-4 py-3 text-right font-semibold">Actions</th></tr></thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {rows.map(({ config: item, status: itemStatus }) => {
                  const active = item.id === activeStore.id
                  return <tr key={item.id} className={active ? 'bg-[var(--color-background)]' : undefined}><td className="px-4 py-4"><div className="flex items-center gap-3"><span className="grid size-9 shrink-0 place-items-center bg-[var(--color-primary)] text-white"><Building2 className="size-4" /></span><div><p className="font-semibold">{item.name}</p>{active && <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">Current store</p>}</div></div></td><td className="px-4 py-4 font-mono text-xs">{item.slug}</td><td className="px-4 py-4">{item.country} · {item.currency}</td><td className="px-4 py-4"><Badge tone={itemStatus === 'ACTIVE' ? 'success' : itemStatus === 'SUSPENDED' ? 'error' : 'warning'}>{itemStatus.toLowerCase()}</Badge></td><td className="px-4 py-4 text-right"><Link to="/admin/store" onClick={() => selectForSettings(item.id)} className="inline-flex h-9 items-center gap-2 border border-[var(--color-border)] px-3 text-sm font-semibold hover:bg-black/5"><Settings className="size-4" /> Settings</Link></td></tr>
                })}
                {rows.length === 0 && <tr><td colSpan={5} className="px-4 py-16 text-center text-[var(--color-text-muted)]">No stores match the current filters.</td></tr>}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex items-center justify-between text-sm"><p className="text-[var(--color-text-muted)]">{total} {total === 1 ? 'store' : 'stores'}</p><div className="flex items-center gap-2"><Button size="sm" variant="secondary" disabled={page <= 1 || listQuery.isFetching} onClick={() => setPage((value) => Math.max(1, value - 1))}><ChevronLeft className="size-4" /> Previous</Button><span className="min-w-20 text-center">{page} / {totalPages}</span><Button size="sm" variant="secondary" disabled={page >= totalPages || listQuery.isFetching} onClick={() => setPage((value) => value + 1)}>Next <ChevronRight className="size-4" /></Button></div></div>
        </>
      )}

      <Modal open={creating} onClose={closeCreate} title="Create store">
        <form className="grid gap-5" onSubmit={form.handleSubmit(submitCreate)}>
          <div className="grid gap-4 sm:grid-cols-2"><Input label="Store name" {...form.register('name')} error={form.formState.errors.name?.message} /><Input label="Logo text" {...form.register('logoText')} error={form.formState.errors.logoText?.message} /></div>
          <Textarea label="Description" {...form.register('description')} error={form.formState.errors.description?.message} />
          <div className="grid gap-4 sm:grid-cols-2"><Input label="Logo URL" type="url" {...form.register('logoUrl')} error={form.formState.errors.logoUrl?.message} /><Input label="Favicon URL" type="url" {...form.register('faviconUrl')} error={form.formState.errors.faviconUrl?.message} /></div>
          <div className="grid gap-4 sm:grid-cols-2"><Input label="Contact email" type="email" {...form.register('email')} error={form.formState.errors.email?.message} /><Input label="Support phone" {...form.register('supportPhone')} error={form.formState.errors.supportPhone?.message} /></div>
          <div className="grid gap-4 sm:grid-cols-2"><Input label="Address line 1" {...form.register('addressLine1')} error={form.formState.errors.addressLine1?.message} /><Input label="Address line 2" {...form.register('addressLine2')} error={form.formState.errors.addressLine2?.message} /><Input label="City" {...form.register('city')} error={form.formState.errors.city?.message} /><Input label="State" {...form.register('state')} error={form.formState.errors.state?.message} /><Input label="Postal code" {...form.register('postalCode')} error={form.formState.errors.postalCode?.message} /><Input label="Address country code" maxLength={2} {...form.register('addressCountry')} error={form.formState.errors.addressCountry?.message} /></div>
          <div className="grid gap-4 sm:grid-cols-2"><Select label="Currency" {...form.register('currency')} error={form.formState.errors.currency?.message}><option value="INR">INR</option><option value="USD">USD</option><option value="GBP">GBP</option></Select><Input label="Country code" maxLength={2} {...form.register('country')} error={form.formState.errors.country?.message} /><Select label="Language" {...form.register('language')} error={form.formState.errors.language?.message}><option value="en">English</option><option value="hi">Hindi</option></Select><Select label="Timezone" {...form.register('timezone')} error={form.formState.errors.timezone?.message}><option value="Asia/Kolkata">Asia/Kolkata</option><option value="Europe/London">Europe/London</option><option value="America/New_York">America/New_York</option></Select></div>
          <div className="grid gap-4 sm:grid-cols-2"><Input label="Instagram URL" type="url" {...form.register('instagram')} error={form.formState.errors.instagram?.message} /><Input label="Facebook URL" type="url" {...form.register('facebook')} error={form.formState.errors.facebook?.message} /><Input label="YouTube URL" type="url" {...form.register('youtube')} error={form.formState.errors.youtube?.message} /></div>
          <Select label="Initial status" {...form.register('status')} error={form.formState.errors.status?.message}><option value="PENDING">Pending</option><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option><option value="SUSPENDED">Suspended</option></Select>
          <Switch label="Maintenance mode" checked={createMaintenanceMode} onChange={(value) => form.setValue('maintenanceMode', value)} />
          {createError && <p role="alert" className="text-sm text-[var(--color-error)]">{createError}</p>}
          <p className="text-xs text-[var(--color-text-muted)]">The backend will generate the store ID and unique slug.</p>
          <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={closeCreate}>Cancel</Button><Button type="submit" loading={createMutation.isPending}><Plus className="size-4" /> Create store</Button></div>
        </form>
      </Modal>
    </div>
  )
}
