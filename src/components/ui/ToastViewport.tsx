import { CheckCircle2, X, XCircle } from 'lucide-react'
import { useToastStore } from '../../stores'
import { IconButton } from '.'

export function ToastViewport() {
  const { messages, dismiss } = useToastStore()
  return (
    <div className="fixed bottom-4 right-4 z-[70] grid w-[min(92vw,360px)] gap-2" aria-live="polite">
      {messages.map((item) => (
        <div key={item.id} className="flex items-center gap-3 border border-[var(--color-border)] bg-[var(--color-surface)] p-3 shadow-lg">
          {item.tone === 'success' ? <CheckCircle2 className="size-5 text-[var(--color-success)]" /> : <XCircle className="size-5 text-[var(--color-error)]" />}
          <p className="flex-1 text-sm font-medium">{item.message}</p>
          <IconButton label="Dismiss notification" className="size-7" onClick={() => dismiss(item.id)}><X className="size-4" /></IconButton>
        </div>
      ))}
    </div>
  )
}
