import { useId, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { LoaderCircle, Search, X } from 'lucide-react'
import { cn } from '../../lib/cn'
import { useAccessibleDialog } from '../../hooks/useAccessibleDialog'

export function Button({
  variant = 'primary',
  size = 'md',
  loading,
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
}) {
  const variants = {
    primary: 'bg-[var(--color-primary)] text-white border-[var(--color-primary)] hover:opacity-90',
    secondary: 'bg-transparent text-[var(--color-text-primary)] border-[var(--color-border)] hover:bg-black/5',
    ghost: 'border-transparent bg-transparent hover:bg-black/5',
    danger: 'bg-[var(--color-error)] text-white border-[var(--color-error)]',
  }
  const sizes = { sm: 'h-9 px-3 text-sm', md: 'h-11 px-5 text-sm', lg: 'h-13 px-7' }
  return (
    <button
      className={cn('inline-flex shrink-0 items-center justify-center gap-2 border font-semibold transition disabled:cursor-not-allowed disabled:opacity-50', variants[variant], sizes[size], className)}
      style={{ borderRadius: 'var(--radius-button)' }}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  )
}

export function IconButton({ label, className, children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button title={label} aria-label={label} className={cn('inline-flex size-10 shrink-0 items-center justify-center border border-transparent transition hover:bg-black/5 disabled:opacity-50', className)} {...props}>
      {children}
    </button>
  )
}

export function Input({ label, error, className, ...props }: InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string }) {
  const id = props.id ?? props.name
  return (
    <label className="grid gap-1.5 text-sm" htmlFor={id}>
      {label && <span className="font-semibold">{label}</span>}
      <input id={id} className={cn('h-11 w-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 outline-none transition focus:border-[var(--color-primary)]', className)} style={{ borderRadius: 'var(--radius-input)' }} {...props} />
      {error && <span className="text-xs text-[var(--color-error)]" role="alert">{error}</span>}
    </label>
  )
}

export function Textarea({ label, error, className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; error?: string }) {
  const id = props.id ?? props.name
  return (
    <label className="grid gap-1.5 text-sm" htmlFor={id}>
      {label && <span className="font-semibold">{label}</span>}
      <textarea id={id} className={cn('min-h-28 w-full resize-y border border-[var(--color-border)] bg-[var(--color-surface)] p-3 outline-none focus:border-[var(--color-primary)]', className)} style={{ borderRadius: 'var(--radius-input)' }} {...props} />
      {error && <span className="text-xs text-[var(--color-error)]" role="alert">{error}</span>}
    </label>
  )
}

export function Select({ label, error, className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { label?: string; error?: string }) {
  const id = props.id ?? props.name
  return (
    <label className="grid gap-1.5 text-sm" htmlFor={id}>
      {label && <span className="font-semibold">{label}</span>}
      <select id={id} className={cn('h-11 w-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 outline-none focus:border-[var(--color-primary)]', className)} style={{ borderRadius: 'var(--radius-input)' }} {...props}>{children}</select>
      {error && <span className="text-xs text-[var(--color-error)]" role="alert">{error}</span>}
    </label>
  )
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (checked: boolean) => void; label: string }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-3 text-sm font-medium">
      <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className={cn('relative h-6 w-11 rounded-full transition', checked ? 'bg-[var(--color-primary)]' : 'bg-gray-300')}>
        <span className={cn('absolute top-1 size-4 rounded-full bg-white transition', checked ? 'left-6' : 'left-1')} />
      </button>
      {label}
    </label>
  )
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'success' | 'warning' | 'error' | 'accent' }) {
  const tones = {
    neutral: 'bg-black/6 text-[var(--color-text-primary)]',
    success: 'bg-green-100 text-green-800',
    warning: 'bg-amber-100 text-amber-800',
    error: 'bg-red-100 text-red-800',
    accent: 'bg-[var(--color-accent)] text-white',
  }
  return <span className={cn('inline-flex items-center px-2 py-1 text-xs font-semibold', tones[tone])}>{children}</span>
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div data-ui="card" className={cn('border border-[var(--color-border)] bg-[var(--color-surface)]', className)} style={{ borderRadius: 'var(--radius-card)' }}>{children}</div>
}

export function PageHeader({ eyebrow, title, description, actions }: { eyebrow?: string; title: string; description?: string; actions?: ReactNode }) {
  return (
    <header className="flex flex-col gap-4 border-b border-[var(--color-border)] pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="eyebrow mb-2 text-[var(--color-accent)]">{eyebrow}</p>}
        <h1 className="heading text-3xl md:text-4xl">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm text-[var(--color-text-muted)]">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  )
}

export function EmptyState({ icon, title, description, action }: { icon?: ReactNode; title: string; description: string; action?: ReactNode }) {
  return <div className="grid min-h-64 place-items-center border border-dashed border-[var(--color-border)] p-8 text-center"><div className="max-w-sm">{icon}<h2 className="heading mt-3 text-2xl">{title}</h2><p className="mt-2 text-sm text-[var(--color-text-muted)]">{description}</p>{action && <div className="mt-5">{action}</div>}</div></div>
}

export function ErrorState({ title = 'Unable to load', description, retry }: { title?: string; description: string; retry?: () => void }) {
  return <div className="grid min-h-64 place-items-center border border-[var(--color-error)]/30 bg-red-50/50 p-8 text-center"><div><h2 className="heading text-2xl">{title}</h2><p className="mt-2 max-w-md text-sm text-[var(--color-text-muted)]">{description}</p>{retry && <Button className="mt-5" variant="secondary" onClick={retry}>Try again</Button>}</div></div>
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse bg-black/8', className)} />
}

export function Spinner({ label = 'Loading' }: { label?: string }) {
  return <LoaderCircle className="mx-auto size-5 animate-spin text-[var(--color-primary)]" aria-label={label} />
}

export function SearchInput({ value, onChange, placeholder = 'Search' }: { value: string; onChange: (value: string) => void; placeholder?: string }) {
  return <label className="relative block"><span className="sr-only">{placeholder}</span><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--color-text-muted)]" /><input className="h-10 w-full border border-[var(--color-border)] bg-[var(--color-surface)] pl-9 pr-8 text-sm outline-none focus:border-[var(--color-primary)]" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />{value && <button aria-label="Clear search" className="absolute right-2 top-1/2 -translate-y-1/2" onClick={() => onChange('')} type="button"><X className="size-4" /></button>}</label>
}

export function Drawer({ open, onClose, title, children, side = 'right' }: { open: boolean; onClose: () => void; title: string; children: ReactNode; side?: 'left' | 'right' }) {
  const titleId = useId()
  const dialogRef = useAccessibleDialog<HTMLDivElement>(open, onClose)
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50">
      <div aria-hidden="true" className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} className={cn('absolute top-0 h-full w-[min(90vw,420px)] overflow-y-auto bg-[var(--color-surface)] shadow-2xl outline-none', side === 'left' ? 'left-0' : 'right-0')}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <h2 id={titleId} className="heading text-xl">{title}</h2>
          <IconButton label="Close" onClick={onClose}><X className="size-5" /></IconButton>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const titleId = useId()
  const dialogRef = useAccessibleDialog<HTMLDivElement>(open, onClose)
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <div aria-hidden="true" className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} className="relative z-10 w-full max-w-xl outline-none">
        <Card className="max-h-[90vh] overflow-y-auto shadow-2xl">
          <div className="flex items-center justify-between border-b border-[var(--color-border)] p-4"><h2 id={titleId} className="heading text-xl">{title}</h2><IconButton label="Close" onClick={onClose}><X className="size-5" /></IconButton></div>
          <div className="p-5">{children}</div>
        </Card>
      </div>
    </div>
  )
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  destructive = false,
}: {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  description: string
  confirmLabel?: string
  destructive?: boolean
}) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <p className="text-sm leading-6 text-[var(--color-text-muted)]">{description}</p>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button variant={destructive ? 'danger' : 'primary'} onClick={() => { onConfirm(); onClose() }}>{confirmLabel}</Button>
      </div>
    </Modal>
  )
}

export function ImageUploadPreview({
  label,
  value,
  onChange,
  aspect = 'wide',
}: {
  label: string
  value?: string
  onChange: (value: string) => void
  aspect?: 'square' | 'wide'
}) {
  function readFile(file?: File) {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => onChange(String(reader.result))
    reader.readAsDataURL(file)
  }
  return (
    <label className="grid cursor-pointer gap-2 text-sm font-semibold">
      {label}
      <span className={cn('grid overflow-hidden border border-dashed border-[var(--color-border)] bg-black/3', aspect === 'square' ? 'aspect-square' : 'aspect-[3/1]')}>
        {value ? <img src={value} alt={`${label} preview`} className="h-full w-full object-cover" /> : <span className="place-self-center px-4 text-center text-xs font-normal text-[var(--color-text-muted)]">Choose a local image<br />PNG, JPG, or WebP</span>}
      </span>
      <input className="sr-only" type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => readFile(event.target.files?.[0])} />
    </label>
  )
}

export function StatusBadge({ status }: { status: string }) {
  const tone = status === 'active' || status === 'paid' || status === 'delivered' ? 'success' : status === 'failed' || status === 'blocked' || status === 'cancelled' ? 'error' : 'warning'
  return <Badge tone={tone}>{status.replaceAll('-', ' ')}</Badge>
}
