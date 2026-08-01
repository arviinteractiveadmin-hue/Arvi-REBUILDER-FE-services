import { useMemo, useState } from 'react'
import { ChevronDown, ChevronUp, Edit3, Plus, Trash2 } from 'lucide-react'
import {
  Button, Card, ConfirmDialog, IconButton, ImageUploadPreview, Input, Modal,
  PageHeader, SearchInput, Select, StatusBadge, Switch, Textarea,
} from '../../components/ui'
import { useCatalogStore, useCommerceAdminStore, useToastStore } from '../../stores'
import type { Category, Collection } from '../../types/domain'

export function CategoriesAdminPage() {
  const { categories, upsertCategory, removeCategory, reorderCategory } = useCommerceAdminStore()
  const products = useCatalogStore((state) => state.products)
  const showToast = useToastStore((state) => state.show)
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<Category | null>(null)
  const [deleting, setDeleting] = useState<Category | null>(null)
  const filtered = categories.filter((item) => item.name.toLowerCase().includes(query.toLowerCase()))

  return <div><PageHeader eyebrow="CATALOG" title="Categories" description="Create nested browsing groups with storefront media and SEO." actions={<Button onClick={() => setEditing(emptyCategory(categories.length))}><Plus className="size-4" /> Add category</Button>} />
    <Card className="mt-6 overflow-hidden"><div className="border-b border-[var(--color-border)] p-4"><SearchInput value={query} onChange={setQuery} placeholder="Search categories" /></div><div className="overflow-x-auto"><table className="w-full min-w-[820px] text-left text-sm"><thead className="bg-[var(--color-background)] text-xs text-[var(--color-text-muted)]"><tr><th className="p-4">Category</th><th className="p-4">Parent</th><th className="p-4">Products</th><th className="p-4">Status</th><th className="p-4">Order</th><th className="p-4">Actions</th></tr></thead><tbody>{filtered.sort((a,b) => a.sortOrder - b.sortOrder).map((item, index) => <tr className="border-t border-[var(--color-border)]" key={item.id}><td className="p-4"><div className="flex items-center gap-3"><img src={item.image} alt="" className="size-12 object-cover" /><div><strong>{item.name}</strong><span className="block text-xs text-[var(--color-text-muted)]">/{item.slug}</span></div></div></td><td className="p-4">{categories.find((category) => category.id === item.parentId)?.name ?? 'Top level'}</td><td className="p-4">{products.filter((product) => product.categoryId === item.id).length}</td><td className="p-4"><StatusBadge status={item.active ? 'active' : 'inactive'} /></td><td className="p-4"><div className="flex"><IconButton label="Move category up" className="size-8" disabled={index === 0} onClick={() => reorderCategory(item.id, -1)}><ChevronUp className="size-4" /></IconButton><IconButton label="Move category down" className="size-8" disabled={index === filtered.length - 1} onClick={() => reorderCategory(item.id, 1)}><ChevronDown className="size-4" /></IconButton></div></td><td className="p-4"><div className="flex"><IconButton label="Edit category" onClick={() => setEditing(item)}><Edit3 className="size-4" /></IconButton><IconButton label="Delete category" className="text-[var(--color-error)]" onClick={() => setDeleting(item)}><Trash2 className="size-4" /></IconButton></div></td></tr>)}</tbody></table></div></Card>
    <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?.name ? 'Edit category' : 'Add category'}>{editing && <CategoryForm category={editing} categories={categories} onSave={(category) => { upsertCategory(category); setEditing(null); showToast('Category saved.') }} />}</Modal>
    <ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} onConfirm={() => { if (deleting) { removeCategory(deleting.id); showToast('Category deleted.') } }} title="Delete category?" description="Products will remain in the catalog but will need another category." confirmLabel="Delete category" destructive />
  </div>
}

function CategoryForm({ category, categories, onSave }: { category: Category; categories: Category[]; onSave: (category: Category) => void }) {
  const [draft, setDraft] = useState(category)
  return <form className="grid gap-4" onSubmit={(event) => { event.preventDefault(); onSave(draft) }}><Input label="Name" required value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value, slug: draft.slug || slugify(event.target.value) })} /><Input label="Slug" required value={draft.slug} onChange={(event) => setDraft({ ...draft, slug: slugify(event.target.value) })} /><Select label="Parent category" value={draft.parentId ?? ''} onChange={(event) => setDraft({ ...draft, parentId: event.target.value || undefined })}><option value="">Top level</option>{categories.filter((item) => item.id !== draft.id).map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}</Select><Textarea label="Description" value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} /><div className="grid gap-4 sm:grid-cols-2"><ImageUploadPreview label="Category image" value={draft.image} onChange={(image) => setDraft({ ...draft, image })} aspect="square" /><ImageUploadPreview label="Category banner" value={draft.banner} onChange={(banner) => setDraft({ ...draft, banner })} /></div><Input label="SEO title" defaultValue={draft.name} /><Textarea label="SEO description" defaultValue={draft.description} /><Switch label="Active on storefront" checked={draft.active} onChange={(active) => setDraft({ ...draft, active })} /><Button type="submit">Save category</Button></form>
}

export function CollectionsAdminPage() {
  const { collections, upsertCollection, removeCollection } = useCommerceAdminStore()
  const products = useCatalogStore((state) => state.products)
  const showToast = useToastStore((state) => state.show)
  const [editing, setEditing] = useState<Collection | null>(null)
  const [deleting, setDeleting] = useState<Collection | null>(null)
  return <div><PageHeader eyebrow="CATALOG" title="Collections" description="Build manual product edits or describe rule-based collections." actions={<Button onClick={() => setEditing(emptyCollection())}><Plus className="size-4" /> Add collection</Button>} /><div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{collections.map((item) => <Card key={item.id} className="overflow-hidden"><img src={item.image} alt="" className="aspect-[3/1] w-full object-cover" /><div className="p-5"><div className="flex items-start justify-between gap-3"><div><h2 className="font-semibold">{item.name}</h2><p className="mt-1 text-xs text-[var(--color-text-muted)]">{item.type} · {item.productIds.length} products</p></div><StatusBadge status={item.active ? 'active' : 'inactive'} /></div><p className="mt-3 line-clamp-2 text-sm text-[var(--color-text-muted)]">{item.description}</p><div className="mt-5 flex gap-2"><Button size="sm" variant="secondary" onClick={() => setEditing(item)}><Edit3 className="size-4" /> Edit</Button><IconButton label="Delete collection" className="text-[var(--color-error)]" onClick={() => setDeleting(item)}><Trash2 className="size-4" /></IconButton></div></div></Card>)}</div>
    <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?.name ? 'Edit collection' : 'Add collection'}>{editing && <CollectionForm collection={editing} products={products} onSave={(collection) => { upsertCollection(collection); setEditing(null); showToast('Collection saved.') }} />}</Modal>
    <ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} onConfirm={() => { if (deleting) removeCollection(deleting.id) }} title="Delete collection?" description="This removes the collection, not its products." confirmLabel="Delete collection" destructive />
  </div>
}

function CollectionForm({ collection, products, onSave }: { collection: Collection; products: ReturnType<typeof useCatalogStore.getState>['products']; onSave: (collection: Collection) => void }) {
  const [draft, setDraft] = useState(collection)
  const selectedProducts = useMemo(() => new Set(draft.productIds), [draft.productIds])
  return <form className="grid gap-4" onSubmit={(event) => { event.preventDefault(); onSave(draft) }}><Input label="Name" required value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value, slug: draft.slug || slugify(event.target.value) })} /><Input label="Slug" required value={draft.slug} onChange={(event) => setDraft({ ...draft, slug: slugify(event.target.value) })} /><Textarea label="Description" value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} /><Select label="Collection type" value={draft.type} onChange={(event) => setDraft({ ...draft, type: event.target.value as Collection['type'] })}><option value="manual">Manual</option><option value="rule-based">Rule-based</option></Select>{draft.type === 'manual' ? <fieldset><legend className="mb-2 text-sm font-semibold">Products</legend><div className="max-h-48 overflow-y-auto border border-[var(--color-border)] p-3">{products.map((product) => <label key={product.id} className="flex items-center gap-2 py-1 text-sm"><input type="checkbox" checked={selectedProducts.has(product.id)} onChange={(event) => setDraft({ ...draft, productIds: event.target.checked ? [...draft.productIds, product.id] : draft.productIds.filter((id) => id !== product.id) })} />{product.name}</label>)}</div></fieldset> : <Textarea label="Collection rule" value={draft.ruleDescription ?? ''} onChange={(event) => setDraft({ ...draft, ruleDescription: event.target.value })} placeholder="Example: Category is Home and price is below ₹10,000" />}<div className="grid gap-4 sm:grid-cols-2"><ImageUploadPreview label="Collection image" value={draft.image} onChange={(image) => setDraft({ ...draft, image })} aspect="square" /><ImageUploadPreview label="Collection banner" value={draft.banner} onChange={(banner) => setDraft({ ...draft, banner })} /></div><Input label="SEO title" value={draft.seoTitle ?? ''} onChange={(event) => setDraft({ ...draft, seoTitle: event.target.value })} /><Textarea label="SEO description" value={draft.seoDescription ?? ''} onChange={(event) => setDraft({ ...draft, seoDescription: event.target.value })} /><Switch label="Active on storefront" checked={draft.active} onChange={(active) => setDraft({ ...draft, active })} /><Button type="submit">Save collection</Button></form>
}

function emptyCategory(sortOrder: number): Category {
  return { id: crypto.randomUUID(), name: '', slug: '', description: '', image: '/images/hero-retail.png', active: true, sortOrder }
}
function emptyCollection(): Collection {
  return { id: crypto.randomUUID(), name: '', slug: '', description: '', image: '/images/hero-retail.png', type: 'manual', productIds: [], active: true }
}
function slugify(value: string) {
  return value.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}
