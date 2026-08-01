import { useEffect, useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { ExternalLink, Monitor, RotateCcw, Save, Smartphone, Tablet } from 'lucide-react'
import { Button, Card, ErrorState, Input, PageHeader, Select, Spinner } from '../../components/ui'
import { themePresets } from '../../config/defaults'
import { apiMode, getApiErrorMessage, getApiStatus } from '../../services/api/client'
import { mapThemeConfig, themeApi } from '../../services/api/theme'
import { useAuthStore, useConfigStore, useToastStore } from '../../stores'
import type { ThemeConfig } from '../../types/domain'

const colors: Array<[keyof ThemeConfig, string]> = [
  ['primary', 'Primary / brand'], ['secondary', 'Secondary / gold'], ['accent', 'Action accent'],
  ['sage', 'Sage green'], ['navy', 'Navy blue'], ['terracotta', 'Terracotta'], ['warmGray', 'Warm gray'],
  ['background', 'Page background'], ['surface', 'Surface'], ['textPrimary', 'Primary text'],
  ['textMuted', 'Muted text'], ['border', 'Border'], ['success', 'Success'], ['warning', 'Warning'],
  ['error', 'Error'],
]

export function ThemeEditorPage() {
  const { themeDraft, updateThemeDraft, resetThemeDraft, publishTheme } = useConfigStore()
  const sessionStoreId = useAuthStore((state) => state.admin?.storeId)
  const showToast = useToastStore((state) => state.show)
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop')
  const widths = { desktop: '100%', tablet: '768px', mobile: '375px' }

  const draftQuery = useQuery({
    queryKey: ['admin', 'config', 'theme', 'draft', sessionStoreId],
    queryFn: themeApi.getDraft,
    enabled: apiMode === 'remote' && Boolean(sessionStoreId),
    staleTime: Number.POSITIVE_INFINITY,
    retry: false,
  })

  useEffect(() => {
    if (draftQuery.data) updateThemeDraft(mapThemeConfig(draftQuery.data.data))
  }, [draftQuery.data, updateThemeDraft])

  const saveMutation = useMutation({
    mutationFn: () => themeApi.saveDraft(themeDraft),
    onSuccess: (draft) => {
      updateThemeDraft(mapThemeConfig(draft.data))
      showToast('Theme draft saved.')
    },
  })

  const publishMutation = useMutation({
    mutationFn: async () => {
      await themeApi.saveDraft(themeDraft)
      return themeApi.publish()
    },
    onSuccess: () => {
      publishTheme()
      showToast('Theme published to the storefront.')
    },
  })

  function saveDraft() {
    if (apiMode === 'remote') saveMutation.mutate()
    else showToast('Theme draft saved locally.')
  }

  function publish() {
    if (apiMode === 'remote') publishMutation.mutate()
    else {
      publishTheme()
      showToast('Theme published to the storefront.')
    }
  }

  const previewStyle = {
    '--preview-primary': themeDraft.primary,
    '--preview-accent': themeDraft.accent,
    '--preview-bg': themeDraft.background,
    '--preview-surface': themeDraft.surface,
    '--preview-text': themeDraft.textPrimary,
    '--preview-muted': themeDraft.textMuted,
    '--preview-radius': `${themeDraft.cardRadius}px`,
    fontFamily: themeDraft.bodyFont,
    color: themeDraft.textPrimary,
    background: themeDraft.background,
    maxWidth: widths[device],
  } as React.CSSProperties

  const mutationError = saveMutation.error ?? publishMutation.error
  const busy = saveMutation.isPending || publishMutation.isPending

  return (
    <div>
      <PageHeader
        eyebrow="CORE CONFIGURATION"
        title="Theme editor"
        description="Draft storefront styles, save them to the current store, then publish a version."
        actions={(
          <>
            <Button variant="secondary" onClick={resetThemeDraft} disabled={busy}>
              <RotateCcw className="size-4" /> Reset draft
            </Button>
            <Button variant="secondary" onClick={saveDraft} loading={saveMutation.isPending} disabled={publishMutation.isPending}>
              <Save className="size-4" /> Save draft
            </Button>
            <Button onClick={publish} loading={publishMutation.isPending} disabled={saveMutation.isPending}>Publish theme</Button>
          </>
        )}
      />

      {apiMode === 'remote' && !sessionStoreId && (
        <div className="mt-6">
          <ErrorState title="Store context required" description="Sign in with a store-bound admin session before editing a theme." />
        </div>
      )}
      {draftQuery.isLoading && <div className="grid min-h-52 place-items-center"><Spinner label="Loading theme draft" /></div>}
      {draftQuery.isError && (
        <div className="mt-6">
          <ErrorState
            title={getApiStatus(draftQuery.error) === 403 ? 'Theme permission required' : 'Unable to load theme'}
            description={getApiErrorMessage(draftQuery.error)}
            retry={() => void draftQuery.refetch()}
          />
        </div>
      )}
      {mutationError && (
        <p className="mt-5 border border-[var(--color-error)] px-4 py-3 text-sm text-[var(--color-error)]" role="alert">
          {getApiErrorMessage(mutationError)}
        </p>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-[350px_1fr]">
        <div className="grid content-start gap-5">
          <Card className="p-5">
            <h2 className="font-semibold">Starter presets</h2>
            <div className="mt-4 grid gap-2">
              {themePresets.map((preset) => (
                <button
                  type="button"
                  key={preset.id}
                  className="border border-[#dfe3df] p-3 text-left hover:border-[#173229]"
                  onClick={() => updateThemeDraft(preset.config)}
                >
                  <span className="font-semibold">{preset.name}</span>
                  <span className="mt-1 block text-xs text-[#68726e]">{preset.description}</span>
                  <span className="mt-3 flex gap-1">
                    {[preset.config.primary, preset.config.accent, preset.config.background].map((color) => (
                      <span className="size-5 border border-black/10" style={{ background: color }} key={color} />
                    ))}
                  </span>
                </button>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="font-semibold">Colour tokens</h2>
            <div className="mt-4 grid gap-3">
              {colors.map(([key, label]) => (
                <label className="flex items-center justify-between gap-3 text-sm" key={key}>
                  <span>{label}</span>
                  <span className="flex items-center gap-2">
                    <input
                      aria-label={`${label} colour`}
                      type="color"
                      value={themeDraft[key] as string}
                      onChange={(event) => updateThemeDraft({ [key]: event.target.value })}
                      className="size-8 cursor-pointer border-0 bg-transparent"
                    />
                    <input
                      aria-label={`${label} hex value`}
                      value={themeDraft[key] as string}
                      onChange={(event) => updateThemeDraft({ [key]: event.target.value })}
                      className="w-24 border border-[#dfe3df] px-2 py-1 font-mono text-xs"
                    />
                  </span>
                </label>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="font-semibold">Typography and shape</h2>
            <div className="mt-4 grid gap-4">
              <Select label="Heading font" value={themeDraft.headingFont} onChange={(event) => updateThemeDraft({ headingFont: event.target.value })}>
                <option value="Georgia, serif">Editorial Serif</option>
                <option value="Arial, sans-serif">Modern Sans</option>
                <option value="'Times New Roman', serif">Classic Serif</option>
              </Select>
              <Select label="Body font" value={themeDraft.bodyFont} onChange={(event) => updateThemeDraft({ bodyFont: event.target.value })}>
                <option value="Inter, ui-sans-serif, system-ui, sans-serif">Inter / System</option>
                <option value="Arial, sans-serif">Arial</option>
                <option value="Georgia, serif">Georgia</option>
              </Select>
              <Input label={`Font scale - ${themeDraft.fontScale.toFixed(2)}`} type="range" min="0.9" max="1.15" step="0.05" value={themeDraft.fontScale} onChange={(event) => updateThemeDraft({ fontScale: Number(event.target.value) })} />
              <Select label="Button style" value={themeDraft.buttonStyle} onChange={(event) => updateThemeDraft({ buttonStyle: event.target.value as ThemeConfig['buttonStyle'] })}>
                <option value="solid">Solid</option><option value="outline">Outline</option>
              </Select>
              <Input label={`Button radius - ${themeDraft.buttonRadius}px`} type="range" min="0" max="20" value={themeDraft.buttonRadius} onChange={(event) => updateThemeDraft({ buttonRadius: Number(event.target.value) })} />
              <Input label={`Card radius - ${themeDraft.cardRadius}px`} type="range" min="0" max="16" value={themeDraft.cardRadius} onChange={(event) => updateThemeDraft({ cardRadius: Number(event.target.value) })} />
              <Input label={`Input radius - ${themeDraft.inputRadius}px`} type="range" min="0" max="20" value={themeDraft.inputRadius} onChange={(event) => updateThemeDraft({ inputRadius: Number(event.target.value) })} />
              <Select label="Shadow level" value={themeDraft.shadowLevel} onChange={(event) => updateThemeDraft({ shadowLevel: event.target.value as ThemeConfig['shadowLevel'] })}>
                <option value="none">None</option><option value="soft">Soft</option><option value="medium">Medium</option>
              </Select>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="font-semibold">Storefront layout</h2>
            <div className="mt-4 grid gap-4">
              <Input label={`Container width - ${themeDraft.containerWidth}px`} type="range" min="960" max="1920" step="20" value={themeDraft.containerWidth} onChange={(event) => updateThemeDraft({ containerWidth: Number(event.target.value) })} />
              <Select label="Product card" value={themeDraft.productCardStyle} onChange={(event) => updateThemeDraft({ productCardStyle: event.target.value as ThemeConfig['productCardStyle'] })}>
                <option value="minimal">Minimal</option><option value="bordered">Bordered</option><option value="elevated">Elevated</option>
              </Select>
              <Select label="Header" value={themeDraft.headerStyle} onChange={(event) => updateThemeDraft({ headerStyle: event.target.value as ThemeConfig['headerStyle'] })}>
                <option value="classic">Classic</option><option value="centered">Centered</option><option value="compact">Compact</option>
              </Select>
              <Select label="Footer" value={themeDraft.footerStyle} onChange={(event) => updateThemeDraft({ footerStyle: event.target.value as ThemeConfig['footerStyle'] })}>
                <option value="columns">Columns</option><option value="minimal">Minimal</option>
              </Select>
            </div>
          </Card>
        </div>

        <div className="min-w-0">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex border border-[#dfe3df] bg-white p-1">
              <button type="button" title="Desktop preview" aria-label="Desktop preview" onClick={() => setDevice('desktop')} className={`grid size-9 place-items-center ${device === 'desktop' ? 'bg-[#173229] text-white' : ''}`}><Monitor className="size-4" /></button>
              <button type="button" title="Tablet preview" aria-label="Tablet preview" onClick={() => setDevice('tablet')} className={`grid size-9 place-items-center ${device === 'tablet' ? 'bg-[#173229] text-white' : ''}`}><Tablet className="size-4" /></button>
              <button type="button" title="Mobile preview" aria-label="Mobile preview" onClick={() => setDevice('mobile')} className={`grid size-9 place-items-center ${device === 'mobile' ? 'bg-[#173229] text-white' : ''}`}><Smartphone className="size-4" /></button>
            </div>
            <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-2 text-xs font-semibold underline">Open storefront <ExternalLink className="size-3" /></a>
          </div>
          <div className="overflow-x-auto bg-[#d8dbd7] p-4 md:p-6">
            <div className="mx-auto min-h-[700px] overflow-hidden shadow-xl transition-all" style={previewStyle}>
              <div className="flex h-14 items-center justify-between border-b border-black/10 bg-[var(--preview-surface)] px-5">
                <strong style={{ letterSpacing: '0.16em' }}>ARDEN & ROW</strong>
                <div className="hidden gap-5 text-xs sm:flex"><span>New</span><span>Shop</span><span>Gifts</span></div>
                <span>Bag (0)</span>
              </div>
              <div className="grid min-h-80 place-items-center bg-[#ddd8cb] p-8 text-center">
                <div>
                  <p className="text-xs font-bold uppercase" style={{ color: 'var(--preview-accent)', letterSpacing: '0.14em' }}>THE AUTUMN EDIT</p>
                  <h2 className="mt-3 text-5xl" style={{ fontFamily: themeDraft.headingFont }}>Objects with purpose.</h2>
                  <p className="mx-auto mt-4 max-w-md text-sm" style={{ color: 'var(--preview-muted)' }}>A considered collection across home, style, and everyday rituals.</p>
                  <button type="button" className="mt-6 border px-5 py-3 text-sm font-semibold" style={{ background: themeDraft.buttonStyle === 'solid' ? 'var(--preview-primary)' : 'transparent', borderColor: 'var(--preview-primary)', borderRadius: `${themeDraft.buttonRadius}px`, color: themeDraft.buttonStyle === 'solid' ? '#ffffff' : 'var(--preview-primary)' }}>Explore the edit</button>
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-2xl" style={{ fontFamily: themeDraft.headingFont }}>Considered favourites</h3>
                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[1, 2, 3, 4].map((item) => (
                    <div key={item} className={themeDraft.productCardStyle === 'bordered' ? 'border border-black/10 p-2' : themeDraft.productCardStyle === 'elevated' ? 'bg-white p-2 shadow-md' : undefined} style={{ borderRadius: 'var(--preview-radius)' }}>
                      <div className="aspect-[4/5] bg-[#e5e2db]" style={{ borderRadius: 'var(--preview-radius)' }} />
                      <p className="mt-2 text-xs font-semibold">Selected object {item}</p>
                      <p className="mt-1 text-xs" style={{ color: 'var(--preview-muted)' }}>INR 4,990</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
