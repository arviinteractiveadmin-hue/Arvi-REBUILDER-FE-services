import { useEffect, useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Save } from 'lucide-react'
import { Button, Card, ErrorState, Input, PageHeader, Select, Spinner, Switch, Textarea } from '../../components/ui'
import { adminStoreToForm, configToStoreForm, storeFormFieldForApiPath, storeFormSchema, storeFormToPayload, type StoreFormValues } from '../../features/stores/storeForm'
import { apiMode, getApiErrorMessage, getApiFieldErrors, getApiStatus } from '../../services/api/client'
import { mapAdminStoreToConfig, storesApi } from '../../services/api/stores'
import { useConfigStore, useToastStore } from '../../stores'

export function StoreSettingsPage() {
  const queryClient = useQueryClient()
  const { store, syncStore, updateStore } = useConfigStore()
  const showToast = useToastStore((state) => state.show)
  const [saveError, setSaveError] = useState('')
  const form = useForm<StoreFormValues>({ resolver: zodResolver(storeFormSchema), defaultValues: configToStoreForm(store) })
  const maintenanceMode = useWatch({ control: form.control, name: 'maintenanceMode' })
  const previousStoreId = useRef(store.id)

  const detailQuery = useQuery({
    queryKey: ['admin', 'stores', store.id],
    queryFn: () => storesApi.get(store.id),
    enabled: apiMode === 'remote',
    retry: false,
  })

  useEffect(() => {
    if (!detailQuery.data) return
    syncStore(mapAdminStoreToConfig(detailQuery.data))
    form.reset(adminStoreToForm(detailQuery.data))
    previousStoreId.current = detailQuery.data.id
  }, [detailQuery.data, form, syncStore])

  useEffect(() => {
    if (apiMode === 'remote' || previousStoreId.current === store.id) return
    previousStoreId.current = store.id
    form.reset(configToStoreForm(store))
  }, [form, store])

  function applyErrors(error: unknown) {
    setSaveError(getApiStatus(error) === 403
      ? 'You do not have permission to update this store.'
      : getApiStatus(error) === 404
        ? 'This store is unavailable or outside your tenant access.'
        : getApiErrorMessage(error))
    for (const [path, message] of Object.entries(getApiFieldErrors(error))) {
      const field = storeFormFieldForApiPath(path)
      if (field) form.setError(field, { message })
    }
  }

  const replaceMutation = useMutation({
    mutationFn: (values: StoreFormValues) => storesApi.replace(store.id, storeFormToPayload(values)),
    onSuccess: async (updated) => {
      setSaveError('')
      syncStore(mapAdminStoreToConfig(updated))
      form.reset(adminStoreToForm(updated))
      await queryClient.invalidateQueries({ queryKey: ['admin', 'stores'] })
      showToast('Store settings saved.')
    },
    onError: applyErrors,
  })

  const maintenanceMutation = useMutation({
    mutationFn: (maintenanceMode: boolean) => storesApi.patch(store.id, { maintenanceMode }),
    onSuccess: async (updated) => {
      setSaveError('')
      syncStore(mapAdminStoreToConfig(updated))
      form.setValue('maintenanceMode', updated.maintenanceMode)
      await queryClient.invalidateQueries({ queryKey: ['admin', 'stores'] })
      showToast(updated.maintenanceMode ? 'Maintenance mode enabled.' : 'Maintenance mode disabled.')
    },
    onError: applyErrors,
  })

  function save(values: StoreFormValues) {
    setSaveError('')
    if (apiMode === 'remote') replaceMutation.mutate(values)
    else {
      const payload = storeFormToPayload(values)
      updateStore({
        name: payload.name,
        description: payload.description ?? '',
        logoText: payload.logoText,
        ...(payload.logoUrl ? { logoUrl: payload.logoUrl } : {}),
        ...(payload.faviconUrl ? { faviconUrl: payload.faviconUrl } : {}),
        contactEmail: payload.email ?? '',
        supportPhone: payload.supportPhone ?? '',
        address: payload.address ? [payload.address.line1, payload.address.line2, payload.address.city, payload.address.state, payload.address.postalCode, payload.address.country].filter(Boolean).join(', ') : '',
        currency: payload.currency,
        language: payload.language,
        timezone: payload.timezone,
        country: payload.country,
        socialLinks: payload.socialLinks ?? {},
        status: payload.status === 'ACTIVE' ? 'open' : 'closed',
        maintenanceMode: payload.maintenanceMode,
      })
      showToast('Store settings saved.')
    }
  }

  function setMaintenance(maintenanceMode: boolean) {
    setSaveError('')
    if (apiMode === 'remote') maintenanceMutation.mutate(maintenanceMode)
    else {
      form.setValue('maintenanceMode', maintenanceMode)
      updateStore({ maintenanceMode })
    }
  }

  if (apiMode === 'remote' && detailQuery.isLoading) return <div className="grid min-h-64 place-items-center"><Spinner label="Loading store settings" /></div>
  if (apiMode === 'remote' && detailQuery.isError) return <ErrorState title={getApiStatus(detailQuery.error) === 403 ? 'Insufficient permission' : getApiStatus(detailQuery.error) === 404 ? 'Store unavailable' : 'Unable to load store'} description={getApiErrorMessage(detailQuery.error)} retry={() => void detailQuery.refetch()} />

  return (
    <div className="max-w-5xl">
      <PageHeader eyebrow={store.slug.toUpperCase()} title="Store settings" description={`Business details for ${store.name} are reflected across its storefront.`} actions={<Button loading={replaceMutation.isPending} onClick={form.handleSubmit(save)}><Save className="size-4" /> Save changes</Button>} />
      <form className="mt-6 grid gap-6" onSubmit={form.handleSubmit(save)}>
        <Card className="p-6"><h2 className="font-semibold">Identity</h2><div className="mt-5 grid gap-4 md:grid-cols-2"><Input label="Store name" {...form.register('name')} error={form.formState.errors.name?.message} /><Input label="Logo text" {...form.register('logoText')} error={form.formState.errors.logoText?.message} /><Textarea className="md:col-span-2" label="Description" {...form.register('description')} error={form.formState.errors.description?.message} /><Input label="Logo URL" type="url" {...form.register('logoUrl')} error={form.formState.errors.logoUrl?.message} /><Input label="Favicon URL" type="url" {...form.register('faviconUrl')} error={form.formState.errors.faviconUrl?.message} /></div></Card>

        <Card className="p-6"><h2 className="font-semibold">Contact and address</h2><div className="mt-5 grid gap-4 md:grid-cols-2"><Input label="Contact email" type="email" {...form.register('email')} error={form.formState.errors.email?.message} /><Input label="Support phone" {...form.register('supportPhone')} error={form.formState.errors.supportPhone?.message} /><Input className="md:col-span-2" label="Address line 1" {...form.register('addressLine1')} error={form.formState.errors.addressLine1?.message} /><Input className="md:col-span-2" label="Address line 2" {...form.register('addressLine2')} error={form.formState.errors.addressLine2?.message} /><Input label="City" {...form.register('city')} error={form.formState.errors.city?.message} /><Input label="State" {...form.register('state')} error={form.formState.errors.state?.message} /><Input label="Postal code" {...form.register('postalCode')} error={form.formState.errors.postalCode?.message} /><Input label="Address country code" maxLength={2} {...form.register('addressCountry')} error={form.formState.errors.addressCountry?.message} /></div></Card>

        <Card className="p-6"><h2 className="font-semibold">Market</h2><div className="mt-5 grid gap-4 md:grid-cols-2"><Select label="Currency" {...form.register('currency')}><option value="INR">Indian Rupee (INR)</option><option value="USD">US Dollar (USD)</option><option value="GBP">Pound Sterling (GBP)</option></Select><Select label="Language" {...form.register('language')}><option value="en">English</option><option value="hi">Hindi</option></Select><Select label="Timezone" {...form.register('timezone')}><option value="Asia/Kolkata">Asia/Kolkata</option><option value="Europe/London">Europe/London</option><option value="America/New_York">America/New_York</option></Select><Input label="Country code" maxLength={2} {...form.register('country')} error={form.formState.errors.country?.message} /><Select label="Status" {...form.register('status')}><option value="PENDING">Pending</option><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option><option value="SUSPENDED">Suspended</option></Select></div></Card>

        <Card className="p-6"><h2 className="font-semibold">Social links</h2><div className="mt-5 grid gap-4 md:grid-cols-2"><Input label="Instagram URL" type="url" {...form.register('instagram')} error={form.formState.errors.instagram?.message} /><Input label="Facebook URL" type="url" {...form.register('facebook')} error={form.formState.errors.facebook?.message} /><Input label="YouTube URL" type="url" {...form.register('youtube')} error={form.formState.errors.youtube?.message} /></div></Card>

        <Card className="p-6"><h2 className="font-semibold">Availability</h2><div className="mt-5"><Switch label="Maintenance mode" checked={maintenanceMode} onChange={setMaintenance} /></div><p className="mt-3 text-xs text-[var(--color-text-muted)]">Maintenance changes are applied immediately.</p></Card>
        {saveError && <p role="alert" className="text-sm text-[var(--color-error)]">{saveError}</p>}
        <button type="submit" className="sr-only">Save store settings</button>
      </form>
    </div>
  )
}
