import { useMemo, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Filter, Grid2X2, Grid3X3 } from 'lucide-react'
import { Button, Drawer, EmptyState, ErrorState, IconButton, Input, PageHeader, Select, Skeleton, Switch } from '../../components/ui'
import { ProductCard } from '../../features/products/ProductCard'
import { useAttributeStore, useCatalogStore, useCommerceAdminStore } from '../../stores'
import { filterProducts } from '../../utils/commerce'

export function CatalogPage({ mode = 'all' }: { mode?: 'all' | 'category' | 'collection' | 'search' }) {
  const { slug } = useParams()
  const [params, setParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [columns, setColumns] = useState<3 | 4>(4)
  const persistedProducts = useCatalogStore((state) => state.products)
  const productRevision = persistedProducts.map((item) => `${item.id}:${item.status}:${item.stock}`).join('|')
  const productQuery = useQuery({
    queryKey: ['storefront-products', productRevision],
    queryFn: async () => {
      await new Promise((resolve) => window.setTimeout(resolve, 220))
      return persistedProducts.filter((product) => product.status === 'active')
    },
  })
  const products = useMemo(() => productQuery.data ?? [], [productQuery.data])
  const categories = useCommerceAdminStore((state) => state.categories)
  const collections = useCommerceAdminStore((state) => state.collections)
  const allAttributeDefinitions = useAttributeStore((state) => state.definitions)
  const attributeDefinitions = useMemo(() => allAttributeDefinitions.filter((item) => item.filterable), [allAttributeDefinitions])
  const category = mode === 'category' ? categories.find((item) => item.slug === slug) : undefined
  const collection = mode === 'collection' ? collections.find((item) => item.slug === slug) : undefined
  const query = params.get('q') ?? ''
  const brands = [...new Set(products.map((product) => product.brand))]

  const results = useMemo(() => filterProducts(products.filter((product) => {
    if (category) return product.categoryId === category.id
    if (collection) return collection.productIds.includes(product.id)
    return true
  }), {
    query,
    category: params.get('category') || undefined,
    brand: params.getAll('brand'),
    availability: params.get('stock') as 'in-stock' | 'out-of-stock' | undefined,
    minPrice: Number(params.get('min')) || undefined,
    maxPrice: Number(params.get('max')) || undefined,
    minRating: Number(params.get('rating')) || undefined,
    discountOnly: params.get('discount') === 'true',
    attributes: Object.fromEntries(attributeDefinitions.map((attribute) => [attribute.code, params.getAll(`attr-${attribute.code}`)])),
    sort: (params.get('sort') || 'recommended') as Parameters<typeof filterProducts>[1]['sort'],
  }), [products, category, collection, query, params, attributeDefinitions])

  function setParam(key: string, value?: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next)
  }

  const title = category?.name ?? collection?.name ?? (mode === 'search' ? (query ? `Results for “${query}”` : 'Search') : 'The full collection')
  const description = category?.description ?? collection?.description ?? 'Discover considered objects across style, home, technology, wellness, pantry, and gifting.'
  const filterContent = <Filters categories={categories} attributes={attributeDefinitions} brands={brands} params={params} setParam={setParam} setValues={(key, selected) => {
    const next = new URLSearchParams(params)
    next.delete(key)
    selected.forEach((value) => next.append(key, value))
    setParams(next)
  }} setBrands={(selected) => {
    const next = new URLSearchParams(params)
    next.delete('brand')
    selected.forEach((brand) => next.append('brand', brand))
    setParams(next)
  }} onClear={() => setParams(query ? { q: query } : {})} />

  if (productQuery.isLoading) return <div className="container-shell py-10"><Skeleton className="h-10 w-72" /><Skeleton className="mt-3 h-4 w-full max-w-xl" /><div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">{Array.from({ length: 8 }, (_, index) => <div key={index}><Skeleton className="aspect-[4/5]" /><Skeleton className="mt-3 h-4 w-3/4" /><Skeleton className="mt-2 h-3 w-1/3" /></div>)}</div></div>
  if (productQuery.isError) return <div className="container-shell py-14"><ErrorState description="The mock catalog request failed." retry={() => void productQuery.refetch()} /></div>

  return (
    <div className="container-shell py-10 md:py-14">
      <PageHeader eyebrow={mode === 'search' ? 'SEARCH' : 'SHOP'} title={title} description={description} />
      {mode === 'search' && <div className="mt-6 max-w-xl"><Input aria-label="Search catalog" value={query} placeholder="Search by product, brand, or category" onChange={(event) => setParam('q', event.target.value)} /></div>}
      <div className="mt-8 flex items-center justify-between border-y border-[var(--color-border)] py-3">
        <div className="flex items-center gap-3"><Button className="lg:hidden" variant="secondary" size="sm" onClick={() => setFiltersOpen(true)}><Filter className="size-4" /> Filters</Button><span className="text-sm text-[var(--color-text-muted)]">{results.length} products</span></div>
        <div className="flex items-center gap-2">
          <IconButton label="Three-column grid" onClick={() => setColumns(3)} className={columns === 3 ? 'bg-black/5' : ''}><Grid2X2 className="size-4" /></IconButton>
          <IconButton label="Four-column grid" onClick={() => setColumns(4)} className={columns === 4 ? 'bg-black/5' : ''}><Grid3X3 className="size-4" /></IconButton>
          <Select aria-label="Sort products" value={params.get('sort') ?? 'recommended'} onChange={(event) => setParam('sort', event.target.value)} className="w-44">
            <option value="recommended">Recommended</option><option value="newest">Newest</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="rating">Highest rated</option><option value="best-selling">Best selling</option>
          </Select>
        </div>
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">{filterContent}</aside>
        {results.length ? <div className={`grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 ${columns === 4 ? 'xl:grid-cols-4' : ''} md:gap-5`}>{results.map((product) => <ProductCard product={product} key={product.id} />)}</div> : <EmptyState title="No products found" description="Try removing a filter or searching for something else." action={<Button variant="secondary" onClick={() => setParams({})}>Clear filters</Button>} />}
      </div>
      {results.length > 0 && <div className="mt-12 flex justify-center gap-2" aria-label="Pagination"><Button variant="secondary" size="sm" disabled>Previous</Button><Button size="sm">1</Button><Button variant="secondary" size="sm">2</Button><Button variant="secondary" size="sm">Next</Button></div>}
      <Drawer open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Filters" side="left"><div className="p-5">{filterContent}</div></Drawer>
    </div>
  )
}

function Filters({ categories, attributes, brands, params, setParam, setValues, setBrands, onClear }: { categories: ReturnType<typeof useCommerceAdminStore.getState>['categories']; attributes: ReturnType<typeof useAttributeStore.getState>['definitions']; brands: string[]; params: URLSearchParams; setParam: (key: string, value?: string) => void; setValues: (key: string, values: string[]) => void; setBrands: (brands: string[]) => void; onClear: () => void }) {
  return (
    <div className="grid gap-6 text-sm">
      <div className="flex items-center justify-between"><h2 className="font-semibold">Filter products</h2><button className="text-xs underline" onClick={onClear}>Clear all</button></div>
      <fieldset className="grid gap-2 border-t border-[var(--color-border)] pt-5"><legend className="mb-3 font-semibold">Category</legend>{categories.map((category) => <label className="flex items-center gap-2" key={category.id}><input type="radio" name="category" checked={params.get('category') === category.id} onChange={() => setParam('category', category.id)} />{category.name}</label>)}</fieldset>
      <fieldset className="grid gap-2 border-t border-[var(--color-border)] pt-5"><legend className="mb-3 font-semibold">Brand</legend>{brands.slice(0, 7).map((brand) => <label className="flex items-center gap-2" key={brand}><input type="checkbox" checked={params.getAll('brand').includes(brand)} onChange={(event) => {
        const current = params.getAll('brand')
        setBrands(event.target.checked ? [...current, brand] : current.filter((item) => item !== brand))
      }} />{brand}</label>)}</fieldset>
      <fieldset className="grid grid-cols-2 gap-2 border-t border-[var(--color-border)] pt-5"><legend className="mb-3 font-semibold">Price</legend><Input aria-label="Minimum price" type="number" placeholder="Min" value={params.get('min') ?? ''} onChange={(event) => setParam('min', event.target.value)} /><Input aria-label="Maximum price" type="number" placeholder="Max" value={params.get('max') ?? ''} onChange={(event) => setParam('max', event.target.value)} /></fieldset>
      <div className="grid gap-3 border-t border-[var(--color-border)] pt-5"><Switch label="In stock only" checked={params.get('stock') === 'in-stock'} onChange={(checked) => setParam('stock', checked ? 'in-stock' : undefined)} /><Switch label="On sale" checked={params.get('discount') === 'true'} onChange={(checked) => setParam('discount', checked ? 'true' : undefined)} /></div>
      <Select label="Minimum rating" value={params.get('rating') ?? ''} onChange={(event) => setParam('rating', event.target.value)}><option value="">Any rating</option><option value="4">4 stars & up</option><option value="4.5">4.5 stars & up</option></Select>
      {attributes.filter((attribute) => attribute.allowedValues.length).map((attribute) => <fieldset className="grid gap-2 border-t border-[var(--color-border)] pt-5" key={attribute.id}><legend className="mb-3 font-semibold">{attribute.name}</legend>{attribute.allowedValues.map((value) => { const key = `attr-${attribute.code}`; const selected = params.getAll(key); return <label className="flex items-center gap-2" key={value}><input type="checkbox" checked={selected.includes(value)} onChange={(event) => setValues(key, event.target.checked ? [...selected, value] : selected.filter((item) => item !== value))} />{attribute.inputType === 'colour' && <span className="size-4 rounded-full border border-black/10" style={{ background: colourValue(value) }} />}{value}</label> })}</fieldset>)}
    </div>
  )
}

function colourValue(value: string) {
  const colors: Record<string,string> = { black: '#111827', ivory: '#F4EFE3', olive: '#6E7F4F', stone: '#B5ADA1', rose: '#C97D8E', chalk: '#F6F3EA', charcoal: '#3B3B3B' }
  return colors[value.toLowerCase()] ?? value
}
