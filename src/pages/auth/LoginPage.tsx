import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { LockKeyhole } from 'lucide-react'
import { Button, Card, Input } from '../../components/ui'
import { useAuthStore } from '../../stores'
import { adminIdentity, adminThemeVariables } from '../../config/admin'
import { apiMode, getApiErrorMessage } from '../../services/api/client'
import { authApi, isAuthApiUnavailable } from '../../services/api/auth'

export function LoginPage({ admin = false }: { admin?: boolean }) {
  const auth = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState(admin ? 'admin@example.com' : 'customer@example.com')
  const [password, setPassword] = useState(admin ? 'Admin@123' : 'Customer@123')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  if (admin ? auth.admin : auth.customer) return <Navigate to={admin ? '/admin/dashboard' : '/account'} replace />

  async function signIn(nextEmail = email, nextPassword = password) {
    const normalizedEmail = nextEmail.trim()
    const normalizedPassword = nextPassword.trim()

    if (!admin && normalizedEmail.toLowerCase() === 'admin@example.com') {
      navigate('/admin/login', { replace: true })
      return
    }

    setSubmitting(true)
    setError('')
    try {
      if (apiMode === 'remote') {
        try {
          const session = admin
            ? await authApi.loginAdmin(normalizedEmail, normalizedPassword)
            : await authApi.loginCustomer(normalizedEmail, normalizedPassword)
          auth.setRemoteSession(session)
        } catch (apiError: unknown) {
          if (!isAuthApiUnavailable(apiError)) throw apiError
          const mockSuccess = admin
            ? auth.loginAdmin(normalizedEmail, normalizedPassword)
            : auth.loginCustomer(normalizedEmail, normalizedPassword)
          if (!mockSuccess) throw apiError
        }
      } else {
        const success = admin
          ? auth.loginAdmin(normalizedEmail, normalizedPassword)
          : auth.loginCustomer(normalizedEmail, normalizedPassword)
        if (!success) {
          setError('The email or password does not match the development credentials.')
          return
        }
      }
      const target = (location.state as { from?: string } | null)?.from
      navigate(target ?? (admin ? '/admin/dashboard' : '/account'), { replace: true })
    } catch (apiError: unknown) {
      setError(getApiErrorMessage(apiError))
    } finally {
      setSubmitting(false)
    }
  }

  function submit(event: React.FormEvent) {
    event.preventDefault()
    void signIn()
  }

  return <main id="main-content" data-theme-scope={admin ? 'admin' : 'storefront'} style={admin ? adminThemeVariables : undefined} tabIndex={-1} className={admin ? 'admin-surface grid min-h-screen place-items-center bg-[var(--color-background)] p-4 outline-none' : 'container-shell grid min-h-[70vh] place-items-center py-14 outline-none'}><Card className="w-full max-w-md p-7 md:p-9"><div className="text-center"><LockKeyhole className="mx-auto size-7 text-[var(--color-accent)]" /><p className="eyebrow mt-4 text-[var(--color-accent)]">{admin ? adminIdentity.displayName : 'WELCOME BACK'}</p><h1 className="heading mt-2 text-3xl">{admin ? 'Store management sign in' : 'Sign in to your account'}</h1></div><form className="mt-7 grid gap-4" onSubmit={submit}><Input label="Email" type="email" autoComplete="email" value={email} onChange={(event) => { setEmail(event.target.value); setError('') }} required /><Input label="Password" type="password" autoComplete="current-password" value={password} onChange={(event) => { setPassword(event.target.value); setError('') }} required />{error && <p className="text-sm text-[var(--color-error)]" role="alert">{error}</p>}<Button type="submit" size="lg" className="w-full" disabled={submitting}>{submitting ? 'Signing in...' : 'Sign in'}</Button></form><div className="mt-6 bg-black/4 p-4 text-xs"><p className="font-semibold">Development-only credentials</p><p className="mt-1 text-[var(--color-text-muted)]">{admin ? 'admin@example.com / Admin@123' : 'customer@example.com / Customer@123'}</p><Button type="button" variant="secondary" size="sm" className="mt-3 w-full" disabled={submitting} onClick={() => void signIn(admin ? 'admin@example.com' : 'customer@example.com', admin ? 'Admin@123' : 'Customer@123')}>Use demo {admin ? 'admin' : 'customer'} account</Button></div>{!admin ? <div className="mt-5 flex flex-wrap justify-between gap-3 text-sm"><Link className="underline" to="/forgot-password">Forgot password?</Link><Link className="underline" to="/register">Create account</Link><Link className="w-full text-center underline" to="/admin/login">Go to admin sign in</Link></div> : <Link className="mt-5 block text-center text-sm underline" to="/login">Customer sign in</Link>}</Card></main>
}
