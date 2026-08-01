import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Eye, Plus, Save, Trash2 } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  Button, Card, IconButton, ImageUploadPreview, Input, PageHeader, Select, Switch, Textarea,
} from '../../components/ui'
import { useAttributeStore, useCatalogStore, useCommerceAdminStore, useToastStore } from '../../stores'
import type { Product, ProductOption, ProductVariant } from '../../types/domain'
import { productFormSchema } from '../../utils/validation'

type ProductFormData = import('zod').infer<typeof productFormSchema>

export function ProductFormPage() {
  const { productId } = useParams()
  const navigate = useNavigate()
  const { products, addProduct, updateProduct } = useCatalogStore()
  const attributes = useAttributeStore((state) => state.definitions)
  const { categories, collections } = useCommerceAdminStore()
  const showToast = useToastStore((state) => state.show)
  const existing = products.find((item) => item.id === productId)
  const defaults = useMemo<ProductFormData>(() => existing ? {
    name: existing.name,
    slug: existing.slug,
    sku: existing.sku,
    brand: existing.brand,
    shortDescription: existing.shortDescription,
    description: existing.description,
    categoryId: existing.categoryId,
    price: existing.price,
    compareAtPrice: existing.compareAtPrice,
    costPrice: existing.costPrice,
    stock: existing.stock,
    lowStockThreshold: existing.lowStockThreshold,
    weight: existing.weight,
    dimensions: existing.dimensions,
    seoTitle: existing.seoTitle,
    seoDescription: existing.seoDescription,
    status: existing.status,
  } : {
    name: '', slug: '', sku: '', brand: '', shortDescription: '', description: '',
    categoryId: '', price: 0, stock: 0, lowStockThreshold: 5,
    seoTitle: '', seoDescription: '', status: 'draft',
  }, [existing])
  const form = useForm<ProductFormData>({ resolver: zodResolver(productFormSchema), defaultValues: defaults })
  const [optionCodes, setOptionCodes] = useState<string[]>(existing?.options.map((item) => item.code) ?? [])
  const [variants, setVariants] = useState<ProductVariant[]>(existing?.variants ?? [])
  const [collectionIds, setCollectionIds] = useState(existing?.collectionIds ?? [])
  const [images, setImages] = useState(existing?.images ?? [{ id: crypto.randomUUID(), url: '/images/hero-retail.png', alt: 'Product preview', primary: true }])
  const [featured, setFeatured] = useState(existing?.featured ?? false)

  function generateVariants() {
    const selected = attributes.filter((attribute) => optionCodes.includes(attribute.code))
    const combinations = cartesian(selected.map((attribute) => attribute.allowedValues.map((value) => ({ [attribute.code]: value }))))
    const baseSku = form.getValues('sku') || 'SKU'
    const basePrice = form.getValues('price') || 0
    setVariants(combinations.map((optionValues, index) => {
      const current = variants.find((variant) => Object.entries(optionValues).every(([key, value]) => variant.optionValues[key] === value))
      return current ?? { id: crypto.randomUUID(), sku: `${baseSku}-${index + 1}`, optionValues, price: basePrice, stock: 0 }
    }))
  }

  function submit(values: ProductFormData) {
    const options: ProductOption[] = attributes.filter((attribute) => optionCodes.includes(attribute.code)).map((attribute) => ({
      code: attribute.code,
      name: attribute.name,
      values: attribute.allowedValues,
      required: attribute.required || attribute.createsVariants,
    }))
    const patch: Partial<Product> = {
      ...values,
      collectionIds,
      images: images.map((image, index) => ({ ...image, alt: image.alt || values.name, primary: index === 0 })),
      options,
      variants,
      stock: variants.length ? variants.reduce((sum, item) => sum + item.stock, 0) : values.stock,
      attributes: attributes.filter((attribute) => optionCodes.includes(attribute.code)).map((attribute) => ({
        code: attribute.code,
        name: attribute.name,
        value: attribute.allowedValues,
      })),
      featured,
    }
    if (existing) updateProduct(existing.id, patch)
    else {
      addProduct({
        ...values,
        ...patch,
        id: crypto.randomUUID(),
        collectionIds,
        images: patch.images!,
        taxStatus: 'taxable',
        rating: 0,
        reviewCount: 0,
        tags: [],
        options,
        variants,
        attributes: patch.attributes!,
        featured,
        createdAt: new Date().toISOString(),
        sales: 0,
      })
    }
    showToast(`Product ${values.status === 'active' ? 'published' : 'saved as draft'}.`)
    navigate('/admin/products')
  }

  return <div className="max-w-6xl"><PageHeader eyebrow="CATALOG" title={existing ? `Edit ${existing.name}` : 'Add product'} description="Create products, industry-specific options, variants, inventory, media, and SEO." actions={<><Link to="/admin/products"><Button variant="ghost"><ArrowLeft className="size-4" /> Back</Button></Link>{existing && <a href={`/products/${existing.slug}`} target="_blank"><Button variant="secondary"><Eye className="size-4" /> Preview</Button></a>}<Button onClick={form.handleSubmit(submit)}><Save className="size-4" /> Save product</Button></>} />
    <form className="mt-6 grid gap-6 lg:grid-cols-[1fr_300px]" onSubmit={form.handleSubmit(submit)}>
      <div className="grid gap-6">
        <Card className="p-6"><h2 className="font-semibold">Basic information</h2><div className="mt-5 grid gap-4"><Input label="Product name" {...form.register('name')} error={form.formState.errors.name?.message} onBlur={(event) => { if (!form.getValues('slug')) form.setValue('slug', slugify(event.target.value)) }} /><div className="grid gap-4 sm:grid-cols-2"><Input label="Slug" {...form.register('slug')} error={form.formState.errors.slug?.message} /><Input label="SKU" {...form.register('sku')} error={form.formState.errors.sku?.message} /></div><Input label="Brand" {...form.register('brand')} error={form.formState.errors.brand?.message} /><Textarea label="Short description" {...form.register('shortDescription')} error={form.formState.errors.shortDescription?.message} /><Textarea label="Full description" className="min-h-40" {...form.register('description')} error={form.formState.errors.description?.message} /></div></Card>
        <Card className="p-6"><h2 className="font-semibold">Pricing & inventory</h2><div className="mt-5 grid gap-4 sm:grid-cols-3"><Input label="Base price" type="number" {...form.register('price', { valueAsNumber: true })} error={form.formState.errors.price?.message} /><Input label="Compare-at price" type="number" {...form.register('compareAtPrice', { setValueAs: optionalNumber })} /><Input label="Cost price" type="number" {...form.register('costPrice', { setValueAs: optionalNumber })} /><Input label="Base stock" type="number" {...form.register('stock', { valueAsNumber: true })} error={form.formState.errors.stock?.message} /><Input label="Low-stock threshold" type="number" {...form.register('lowStockThreshold', { valueAsNumber: true })} /></div></Card>
        <Card className="p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-semibold">Variants & dynamic attributes</h2><p className="mt-1 text-xs text-[var(--color-text-muted)]">Select variant-producing definitions, then generate all combinations.</p></div><Button type="button" size="sm" variant="secondary" onClick={generateVariants}>Generate variants</Button></div><div className="mt-5 grid gap-3 sm:grid-cols-2">{attributes.map((attribute) => <label key={attribute.id} className="flex items-start gap-3 border border-[var(--color-border)] p-3 text-sm"><input className="mt-1" type="checkbox" checked={optionCodes.includes(attribute.code)} onChange={(event) => setOptionCodes(event.target.checked ? [...optionCodes, attribute.code] : optionCodes.filter((code) => code !== attribute.code))} /><span><strong className="block">{attribute.name}</strong><span className="text-xs text-[var(--color-text-muted)]">{attribute.allowedValues.join(', ') || attribute.inputType}{attribute.createsVariants ? ' · Creates variants' : ''}</span></span></label>)}</div>{variants.length ? <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[650px] text-sm"><thead className="bg-[var(--color-background)] text-left text-xs"><tr><th className="p-3">Variant</th><th className="p-3">SKU</th><th className="p-3">Price</th><th className="p-3">Inventory</th><th className="p-3"></th></tr></thead><tbody>{variants.map((variant,index) => <tr className="border-b border-[var(--color-border)]" key={variant.id}><td className="p-3">{Object.values(variant.optionValues).join(' / ') || 'Default'}</td><td className="p-3"><input aria-label={`Variant ${index + 1} SKU`} className="w-36 border border-[var(--color-border)] p-2" value={variant.sku} onChange={(event) => setVariants(variants.map((item) => item.id === variant.id ? { ...item, sku: event.target.value } : item))} /></td><td className="p-3"><input aria-label={`Variant ${index + 1} price`} className="w-24 border border-[var(--color-border)] p-2" type="number" value={variant.price} onChange={(event) => setVariants(variants.map((item) => item.id === variant.id ? { ...item, price: Number(event.target.value) } : item))} /></td><td className="p-3"><input aria-label={`Variant ${index + 1} inventory`} className="w-20 border border-[var(--color-border)] p-2" type="number" value={variant.stock} onChange={(event) => setVariants(variants.map((item) => item.id === variant.id ? { ...item, stock: Number(event.target.value) } : item))} /></td><td className="p-3"><IconButton label="Remove variant" onClick={() => setVariants(variants.filter((item) => item.id !== variant.id))}><Trash2 className="size-4" /></IconButton></td></tr>)}</tbody></table></div> : <p className="mt-5 border border-dashed border-[var(--color-border)] p-5 text-center text-sm text-[var(--color-text-muted)]">No variants generated. Products without variants can use base inventory.</p>}</Card>
        <Card className="p-6"><h2 className="font-semibold">Shipping & SEO</h2><div className="mt-5 grid gap-4 sm:grid-cols-2"><Input label="Weight (kg)" type="number" step="0.1" {...form.register('weight', { setValueAs: optionalNumber })} /><Input label="Dimensions" placeholder="L × W × H cm" {...form.register('dimensions')} /><Input label="SEO title" {...form.register('seoTitle')} error={form.formState.errors.seoTitle?.message} /><Textarea label="SEO description" {...form.register('seoDescription')} error={form.formState.errors.seoDescription?.message} /></div></Card>
      </div>
      <aside className="grid content-start gap-6">
        <Card className="p-5"><Select label="Publishing status" {...form.register('status')}><option value="draft">Draft</option><option value="active">Active</option><option value="archived">Archived</option></Select><div className="mt-4"><Switch label="Featured product" checked={featured} onChange={setFeatured} /></div></Card>
        <Card className="p-5"><Select label="Category" {...form.register('categoryId')}><option value="">Select category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</Select>{form.formState.errors.categoryId && <p className="mt-1 text-xs text-[var(--color-error)]">{form.formState.errors.categoryId.message}</p>}<fieldset className="mt-4"><legend className="mb-2 text-sm font-semibold">Collections</legend>{collections.map((collection) => <label className="flex items-center gap-2 py-1 text-sm" key={collection.id}><input type="checkbox" checked={collectionIds.includes(collection.id)} onChange={(event) => setCollectionIds(event.target.checked ? [...collectionIds, collection.id] : collectionIds.filter((id) => id !== collection.id))} />{collection.name}</label>)}</fieldset></Card>
        <Card className="p-5"><h2 className="font-semibold">Images</h2><div className="mt-4 grid gap-4">{images.map((image,index) => <div key={image.id}><ImageUploadPreview label={index === 0 ? 'Primary image' : `Image ${index + 1}`} value={image.url} onChange={(url) => setImages(images.map((item) => item.id === image.id ? { ...item, url } : item))} aspect="square" />{images.length > 1 && <Button className="mt-2 w-full" type="button" size="sm" variant="ghost" onClick={() => setImages(images.filter((item) => item.id !== image.id))}><Trash2 className="size-4" /> Remove image</Button>}</div>)}</div><Button className="mt-4 w-full" type="button" variant="secondary" size="sm" onClick={() => setImages([...images, { id: crypto.randomUUID(), url: '', alt: form.getValues('name') }])}><Plus className="size-4" /> Add image</Button></Card>
      </aside>
    </form>
  </div>
}

function cartesian(groups: Array<Array<Record<string, string>>>) {
  if (!groups.length) return []
  return groups.reduce<Array<Record<string, string>>>((result, group) => result.flatMap((left) => group.map((right) => ({ ...left, ...right }))), [{}])
}
function optionalNumber(value: unknown) {
  return value === '' || value === undefined ? undefined : Number(value)
}
function slugify(value: string) {
  return value.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}
