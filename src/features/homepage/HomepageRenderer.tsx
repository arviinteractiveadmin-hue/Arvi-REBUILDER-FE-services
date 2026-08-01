import { ArrowRight, Mail } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button, Input } from '../../components/ui'
import { useCatalogStore, useCommerceAdminStore, useContentStore } from '../../stores'
import type { HomepageSection } from '../../types/domain'
import { ProductCard } from '../products/ProductCard'

export function HomepageRenderer({ sections }: { sections: HomepageSection[] }) {
  const products = useCatalogStore((state) => state.products)
  const categories = useCommerceAdminStore((state) => state.categories)
  const testimonials = useContentStore((state) => state.testimonials)
  return <>{sections.filter((section) => section.visible).sort((a, b) => a.sortOrder - b.sortOrder).map((section) => {
    if (section.type === 'hero') return <HeroSection key={section.id} section={section} />
    if (section.type === 'category-grid') return <section key={section.id} className="container-shell py-16 md:py-24"><SectionHeading section={section} /><div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">{categories.filter((category) => section.categoryIds?.includes(category.id)).map((category, index) => <Link to={`/categories/${category.slug}`} key={category.id} className="group"><div className="aspect-[4/5] overflow-hidden bg-[#e8e5dd]"><img src={category.image} alt="" className="h-full w-full scale-[1.5] object-cover transition duration-500 group-hover:scale-[1.58]" style={{ objectPosition: `${30 + index * 16}% center` }} /></div><h3 className="heading mt-3 text-xl">{category.name}</h3><p className="mt-1 hidden text-sm text-[var(--color-text-muted)] sm:block">{category.description}</p></Link>)}</div></section>
    if (section.type === 'featured-products' || section.type === 'new-arrivals') {
      const selected = section.productIds?.map((id) => products.find((product) => product.id === id)).filter(Boolean) ?? products.slice(0, 4)
      return <section key={section.id} className="container-shell py-16 md:py-24"><SectionHeading section={section} /><div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-5">{selected.map((product) => product && <ProductCard product={product} key={product.id} />)}</div></section>
    }
    if (section.type === 'promotional-banner') return <section key={section.id} className="bg-[var(--color-primary)] py-16 text-center text-white md:py-24"><div className="container-shell"><p className="eyebrow text-white/60">THE GIFT EDIT</p><h2 className="heading mx-auto mt-3 max-w-2xl text-4xl md:text-5xl">{section.title}</h2><p className="mx-auto mt-4 max-w-xl text-white/70">{section.description}</p>{section.link && <Link to={section.link}><Button className="mt-7 border-white" style={{ background: '#ffffff', color: 'var(--color-primary)' }}>{section.linkLabel}</Button></Link>}</div></section>
    if (section.type === 'testimonials') return <section key={section.id} className="container-shell py-16"><SectionHeading section={section} /><div className="grid gap-px bg-[var(--color-border)] md:grid-cols-3">{testimonials.map((item) => <blockquote key={item.id} className="bg-[var(--color-surface)] p-7"><p className="text-[var(--color-accent)]">★★★★★</p><p className="heading mt-5 text-xl leading-8">“{item.quote}”</p><footer className="mt-5 text-xs font-semibold uppercase">{item.name}, {item.role}</footer></blockquote>)}</div></section>
    if (section.type === 'newsletter') return <section key={section.id} className="border-y border-[var(--color-border)] bg-[var(--color-surface)] py-14"><div className="container-shell grid items-center gap-8 md:grid-cols-2"><div><Mail className="mb-4 size-6 text-[var(--color-accent)]" /><h2 className="heading text-3xl">{section.title}</h2><p className="mt-2 text-sm text-[var(--color-text-muted)]">{section.description}</p></div><form className="flex gap-2" onSubmit={(event) => event.preventDefault()}><Input aria-label="Email address" type="email" placeholder="Email address" className="min-w-0" required /><Button type="submit">Subscribe</Button></form></div></section>
    return <section key={section.id} className="container-shell py-16 text-center"><SectionHeading section={section} /><p className="mx-auto max-w-2xl text-[var(--color-text-muted)]">{section.description}</p></section>
  })}</>
}

function HeroSection({ section }: { section: HomepageSection }) {
  return (
    <section className="relative min-h-[min(760px,78vh)] overflow-hidden bg-[var(--color-warm-gray)]">
      <img src={section.image} alt="" className="absolute inset-0 h-full w-full object-cover object-center" />
      <div className="absolute inset-y-0 left-0 w-[76%] bg-[var(--color-background)] opacity-90 md:w-[58%]" />
      <div className="container-shell relative flex min-h-[min(760px,78vh)] items-center pb-20 pt-16">
        <div className="max-w-xl">
          <p className="eyebrow text-[var(--color-accent)]">{section.subtitle}</p>
          <h1 className="heading mt-4 text-5xl leading-[1.05] sm:text-6xl md:text-7xl">{section.title}</h1>
          <p className="mt-5 max-w-md text-base leading-7 text-[var(--color-secondary)]">{section.description}</p>
          {section.link && <Link to={section.link}><Button size="lg" className="mt-8">{section.linkLabel}<ArrowRight className="size-4" /></Button></Link>}
        </div>
      </div>
    </section>
  )
}

function SectionHeading({ section }: { section: HomepageSection }) {
  return <div className="mb-8 flex items-end justify-between gap-4"><div>{section.subtitle && <p className="eyebrow mb-2 text-[var(--color-accent)]">{section.subtitle}</p>}<h2 className="heading text-3xl md:text-4xl">{section.title}</h2>{section.description && <p className="mt-2 text-sm text-[var(--color-text-muted)]">{section.description}</p>}</div>{section.link && <Link to={section.link} className="hidden items-center gap-2 text-sm font-semibold sm:flex">{section.linkLabel}<ArrowRight className="size-4" /></Link>}</div>
}
