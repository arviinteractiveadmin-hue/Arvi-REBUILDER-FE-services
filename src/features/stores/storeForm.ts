import { z } from 'zod'
import type { StoreConfig } from '../../types/domain'
import type { AdminStore, StorePayload, StoreStatus } from '../../services/api/stores'

const optionalEmail = z.union([z.literal(''), z.string().email('Enter a valid email address')])
const optionalUrl = z.union([z.literal(''), z.string().url('Enter a valid HTTP or HTTPS URL').refine((value) => /^https?:\/\//i.test(value), 'Only HTTP or HTTPS URLs are supported')])

export const storeFormSchema = z.object({
  name: z.string().trim().min(2, 'Store name is required').max(150),
  description: z.string().trim().max(10_000),
  logoText: z.string().trim().min(1, 'Logo text is required').max(100),
  logoUrl: optionalUrl,
  faviconUrl: optionalUrl,
  email: optionalEmail,
  supportPhone: z.union([z.literal(''), z.string().trim().min(7, 'Enter a valid support phone').max(32)]),
  addressLine1: z.string().trim().max(255),
  addressLine2: z.string().trim().max(255),
  city: z.string().trim().max(100),
  state: z.string().trim().max(100),
  postalCode: z.string().trim().max(32),
  addressCountry: z.string().trim().toUpperCase(),
  currency: z.string().trim().length(3, 'Use a three-letter currency code').toUpperCase(),
  language: z.string().trim().regex(/^[a-z]{2,3}(?:-[A-Z]{2})?$/, 'Use a language code such as en'),
  timezone: z.string().trim().min(1, 'Timezone is required'),
  country: z.string().trim().length(2, 'Use a two-letter country code').toUpperCase(),
  instagram: optionalUrl,
  facebook: optionalUrl,
  youtube: optionalUrl,
  status: z.enum(['PENDING', 'ACTIVE', 'INACTIVE', 'SUSPENDED']),
  maintenanceMode: z.boolean(),
}).superRefine((value, context) => {
  const hasAddress = [value.addressLine1, value.addressLine2, value.city, value.state, value.postalCode].some(Boolean)
  if (!hasAddress) return
  const required: Array<[keyof StoreFormValues, string]> = [
    ['addressLine1', value.addressLine1], ['city', value.city], ['state', value.state],
    ['postalCode', value.postalCode], ['addressCountry', value.addressCountry],
  ]
  for (const [field, fieldValue] of required) {
    if (!fieldValue) context.addIssue({ code: z.ZodIssueCode.custom, path: [field], message: 'Complete all required address fields' })
  }
  if (value.addressCountry && value.addressCountry.length !== 2) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['addressCountry'], message: 'Use a two-letter country code' })
  }
})

export type StoreFormValues = z.infer<typeof storeFormSchema>

export const emptyStoreForm: StoreFormValues = {
  name: '', description: '', logoText: '', logoUrl: '', faviconUrl: '', email: '', supportPhone: '',
  addressLine1: '', addressLine2: '', city: '', state: '', postalCode: '', addressCountry: 'IN',
  currency: 'INR', language: 'en', timezone: 'Asia/Kolkata', country: 'IN',
  instagram: '', facebook: '', youtube: '', status: 'PENDING', maintenanceMode: false,
}

export function adminStoreToForm(store: AdminStore): StoreFormValues {
  return {
    name: store.name,
    description: store.description ?? '',
    logoText: store.logoText ?? store.name.toUpperCase(),
    logoUrl: store.logoUrl ?? '',
    faviconUrl: store.faviconUrl ?? '',
    email: store.email ?? '',
    supportPhone: store.supportPhone ?? '',
    addressLine1: store.address?.line1 ?? '',
    addressLine2: store.address?.line2 ?? '',
    city: store.address?.city ?? '',
    state: store.address?.state ?? '',
    postalCode: store.address?.postalCode ?? '',
    addressCountry: store.address?.country ?? store.country,
    currency: store.currency,
    language: store.language,
    timezone: store.timezone,
    country: store.country,
    instagram: store.socialLinks?.instagram ?? '',
    facebook: store.socialLinks?.facebook ?? '',
    youtube: store.socialLinks?.youtube ?? '',
    status: store.status,
    maintenanceMode: store.maintenanceMode,
  }
}

export function configToStoreForm(store: StoreConfig): StoreFormValues {
  return {
    ...emptyStoreForm,
    name: store.name,
    description: store.description,
    logoText: store.logoText,
    logoUrl: store.logoUrl ?? '',
    faviconUrl: store.faviconUrl ?? '',
    email: store.contactEmail,
    supportPhone: store.supportPhone,
    addressLine1: store.address,
    currency: store.currency,
    language: store.language === 'English' ? 'en' : store.language === 'Hindi' ? 'hi' : store.language,
    timezone: store.timezone,
    country: store.country.length === 2 ? store.country : 'IN',
    instagram: store.socialLinks.instagram ?? '',
    facebook: store.socialLinks.facebook ?? '',
    youtube: store.socialLinks.youtube ?? '',
    status: store.status === 'open' ? 'ACTIVE' : 'INACTIVE',
    maintenanceMode: store.maintenanceMode,
  }
}

const optional = (value: string) => value.trim() || undefined

export function storeFormToPayload(values: StoreFormValues): StorePayload {
  const hasAddress = [values.addressLine1, values.addressLine2, values.city, values.state, values.postalCode].some(Boolean)
  return {
    name: values.name.trim(),
    ...(optional(values.description) ? { description: values.description.trim() } : {}),
    logoText: values.logoText.trim(),
    ...(optional(values.logoUrl) ? { logoUrl: values.logoUrl.trim() } : {}),
    ...(optional(values.faviconUrl) ? { faviconUrl: values.faviconUrl.trim() } : {}),
    ...(optional(values.email) ? { email: values.email.trim() } : {}),
    ...(optional(values.supportPhone) ? { supportPhone: values.supportPhone.trim() } : {}),
    ...(hasAddress ? { address: {
      line1: values.addressLine1.trim(),
      ...(optional(values.addressLine2) ? { line2: values.addressLine2.trim() } : {}),
      city: values.city.trim(), state: values.state.trim(), postalCode: values.postalCode.trim(),
      country: values.addressCountry.trim().toUpperCase(),
    } } : {}),
    currency: values.currency.trim().toUpperCase(),
    language: values.language.trim(),
    timezone: values.timezone.trim(),
    country: values.country.trim().toUpperCase(),
    socialLinks: { instagram: values.instagram.trim(), facebook: values.facebook.trim(), youtube: values.youtube.trim() },
    status: values.status as StoreStatus,
    maintenanceMode: values.maintenanceMode,
  }
}

const apiFieldMap: Record<string, keyof StoreFormValues> = {
  name: 'name', description: 'description', logoText: 'logoText', logoUrl: 'logoUrl', faviconUrl: 'faviconUrl',
  email: 'email', supportPhone: 'supportPhone', currency: 'currency', language: 'language', timezone: 'timezone',
  country: 'country', status: 'status', maintenanceMode: 'maintenanceMode',
  'address.line1': 'addressLine1', 'address.line2': 'addressLine2', 'address.city': 'city',
  'address.state': 'state', 'address.postalCode': 'postalCode', 'address.country': 'addressCountry',
  'socialLinks.instagram': 'instagram', 'socialLinks.facebook': 'facebook', 'socialLinks.youtube': 'youtube',
}

export function storeFormFieldForApiPath(path: string) {
  return apiFieldMap[path.replace(/^data\./, '')]
}
