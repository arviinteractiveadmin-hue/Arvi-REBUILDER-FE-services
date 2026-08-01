import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Button, EmptyState } from '../components/ui'
import { AlertTriangle } from 'lucide-react'

export class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application error', error, info)
  }

  render() {
    if (this.state.hasError) {
      return <main id="main-content" tabIndex={-1} className="container-shell py-20 outline-none"><EmptyState icon={<AlertTriangle className="mx-auto size-8 text-[var(--color-error)]" />} title="Something went wrong" description="The application could not render this page. Your saved configuration is untouched." action={<Button onClick={() => window.location.reload()}>Reload application</Button>} /></main>
    }
    return this.props.children
  }
}
