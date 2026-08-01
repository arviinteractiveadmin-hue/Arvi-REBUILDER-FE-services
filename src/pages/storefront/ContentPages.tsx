import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button, Card, Input, PageHeader, Textarea } from '../../components/ui'
import { useAuthStore, useCommerceAdminStore, useContentStore } from '../../stores'

export function CategoriesPage() {
  const allCategories = useCommerceAdminStore((state) => state.categories)
  const categories = allCategories.filter((item) => item.active)
  return <div className="container-shell py-12"><PageHeader eyebrow="EXPLORE" title="Shop by category" /><div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3">{categories.map((category, index) => <Link to={`/categories/${category.slug}`} key={category.id}><Card className="group overflow-hidden"><div className="aspect-[5/3] overflow-hidden"><img src={category.image} alt="" className="h-full w-full scale-150 object-cover transition group-hover:scale-[1.58]" style={{ objectPosition: `${25 + index * 12}% center` }} /></div><div className="p-4"><h2 className="heading text-xl">{category.name}</h2><p className="mt-1 text-sm text-[var(--color-text-muted)]">{category.description}</p></div></Card></Link>)}</div></div>
}

export function ContentPage() {
  const location = useLocation()
  const slug = location.pathname.slice(1)
  const { pages, faqs } = useContentStore()
  const page = pages.find((item) => item.slug === slug && item.published)
  if (slug === 'faq') return <div className="container-shell max-w-4xl py-14"><PageHeader eyebrow="HELP" title="Frequently asked questions" /><div className="mt-8 divide-y divide-[var(--color-border)]">{faqs.map((faq) => <details key={faq.id} className="py-5"><summary className="cursor-pointer font-semibold">{faq.question}</summary><p className="mt-3 text-sm leading-6 text-[var(--color-text-muted)]">{faq.answer}</p></details>)}</div></div>
  if (slug === 'contact') return <ContactPage />
  if (page) return <div className="container-shell max-w-4xl py-14"><PageHeader eyebrow="ARDEN & ROW" title={page.title} /><div className="mt-8 text-lg leading-8 text-[var(--color-text-muted)]">{page.content}</div></div>
  return <div className="container-shell max-w-4xl py-14"><PageHeader title={slug.replaceAll('-', ' ')} /><p className="mt-6 text-[var(--color-text-muted)]">This configurable content page is ready to be managed from the admin console.</p></div>
}

function ContactPage() {
  const [sent, setSent] = useState(false)
  return <div className="container-shell max-w-5xl py-14"><PageHeader eyebrow="GET IN TOUCH" title="We’re here to help" description="Our studio team replies within one business day." /><div className="mt-8 grid gap-10 md:grid-cols-2"><div><h2 className="heading text-2xl">Contact</h2><p className="mt-4 text-sm leading-7 text-[var(--color-text-muted)]">hello@ardenrow.example<br />+91 98765 43210<br /><br />Monday–Saturday<br />10:00–18:00 IST</p></div><Card className="p-6">{sent ? <div className="grid min-h-64 place-items-center text-center"><div><h2 className="heading text-2xl">Message received</h2><p className="mt-2 text-sm text-[var(--color-text-muted)]">This was a mock submission.</p></div></div> : <form className="grid gap-4" onSubmit={(event) => { event.preventDefault(); setSent(true) }}><Input label="Name" required /><Input label="Email" type="email" required /><Textarea label="Message" required /><Button type="submit">Send message</Button></form>}</Card></div></div>
}

export function SimpleAuthPage({ type }: { type: 'register' | 'forgot' }) {
  const auth = useAuthStore()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  function submit(event: React.FormEvent) {
    event.preventDefault()
    if (type === 'register') {
      if (!auth.registerCustomer(name, email, password)) { setMessage('Enter a name, valid email, and password of at least 8 characters.'); return }
      navigate('/account')
    } else {
      setMessage(auth.requestPasswordReset(email) ? 'A mock reset link has been generated. No email was sent.' : 'Enter a valid email address.')
    }
  }
  return <div className="container-shell grid min-h-[65vh] place-items-center py-14"><Card className="w-full max-w-md p-7"><p className="eyebrow text-[var(--color-accent)]">{type === 'register' ? 'JOIN ARDEN & ROW' : 'ACCOUNT RECOVERY'}</p><h1 className="heading mt-2 text-3xl">{type === 'register' ? 'Create your account' : 'Reset your password'}</h1><form className="mt-6 grid gap-4" onSubmit={submit}>{type === 'register' && <Input label="Name" value={name} onChange={(event) => setName(event.target.value)} required />}<Input label="Email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />{type === 'register' && <Input label="Password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={8} />}{message && <p className={`text-sm ${message.startsWith('A mock') ? 'text-[var(--color-success)]' : 'text-[var(--color-error)]'}`} role="status">{message}</p>}<Button type="submit">{type === 'register' ? 'Create account' : 'Send mock reset link'}</Button></form><Link className="mt-5 block text-sm underline" to="/login">Back to sign in</Link></Card></div>
}
