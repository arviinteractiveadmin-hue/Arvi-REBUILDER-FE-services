import { useState } from 'react'
import { ChevronDown, ChevronUp, CornerDownRight, Edit3, Plus, Save, Trash2 } from 'lucide-react'
import { Button, Card, ConfirmDialog, IconButton, Input, PageHeader, Select, Switch } from '../../components/ui'
import { useConfigStore, useToastStore } from '../../stores'
import type { LinkType, NavigationItem, NavigationMenu } from '../../types/domain'

const emptyForm = { id: '', label: '', href: '/products', linkType: 'page' as LinkType, parentId: '' }

export function NavigationBuilderPage() {
  const { navigationDraft, setNavigationDraft, publishNavigation } = useConfigStore()
  const showToast = useToastStore((state) => state.show)
  const [selectedMenuId, setSelectedMenuId] = useState(navigationDraft[0]?.id ?? '')
  const [form, setForm] = useState(emptyForm)
  const [deleting, setDeleting] = useState<NavigationItem | null>(null)
  const menu = navigationDraft.find((item) => item.id === selectedMenuId) ?? navigationDraft[0]
  if (!menu) return null

  function replaceMenu(next: NavigationMenu) {
    setNavigationDraft(navigationDraft.map((item) => item.id === next.id ? next : item))
  }
  function updateTop(id: string, patch: Partial<NavigationItem>) {
    replaceMenu({ ...menu, items: menu.items.map((item) => item.id === id ? { ...item, ...patch } : item) })
  }
  function saveItem() {
    if (!form.label.trim() || !form.href.trim()) return
    const value: NavigationItem = { id: form.id || crypto.randomUUID(), label: form.label.trim(), href: form.href.trim(), linkType: form.linkType, enabled: true }
    if (form.id) {
      replaceMenu({ ...menu, items: menu.items.map((item) => {
        if (item.id === form.id) return { ...item, ...value, children: item.children }
        return { ...item, children: item.children?.map((child) => child.id === form.id ? { ...child, ...value } : child) }
      }) })
    } else if (form.parentId) {
      replaceMenu({ ...menu, items: menu.items.map((item) => item.id === form.parentId ? { ...item, children: [...(item.children ?? []), value] } : item) })
    } else {
      replaceMenu({ ...menu, items: [...menu.items, value] })
    }
    setForm(emptyForm)
  }
  function editItem(item: NavigationItem, parentId = '') {
    setForm({ id: item.id, label: item.label, href: item.href, linkType: item.linkType, parentId })
  }
  function removeItem(item: NavigationItem) {
    replaceMenu({ ...menu, items: menu.items.filter((current) => current.id !== item.id).map((current) => ({ ...current, children: current.children?.filter((child) => child.id !== item.id) })) })
  }
  function move(index: number, direction: -1 | 1) {
    const items = [...menu.items]
    const target = index + direction
    if (target < 0 || target >= items.length) return
    ;[items[index], items[target]] = [items[target], items[index]]
    replaceMenu({ ...menu, items })
  }
  function createMenu() {
    const next: NavigationMenu = { id: crypto.randomUUID(), name: `Menu ${navigationDraft.length + 1}`, location: 'footer', items: [] }
    setNavigationDraft([...navigationDraft, next])
    setSelectedMenuId(next.id)
  }

  return <div className="max-w-6xl"><PageHeader eyebrow="CORE CONFIGURATION" title="Navigation builder" description="Create menus and edit accessible nested links with deterministic ordering." actions={<><Button variant="secondary" onClick={() => showToast('Navigation draft saved locally.')}><Save className="size-4" /> Save draft</Button><Button onClick={() => { publishNavigation(); showToast('Navigation published to the storefront.') }}>Publish navigation</Button></>} />
    <div className="mt-6 flex flex-wrap items-end gap-3"><Select label="Menu" value={menu.id} onChange={(event) => setSelectedMenuId(event.target.value)} className="min-w-56">{navigationDraft.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</Select><Input label="Menu name" value={menu.name} onChange={(event) => replaceMenu({ ...menu, name: event.target.value })} /><Select label="Location" value={menu.location} onChange={(event) => replaceMenu({ ...menu, location: event.target.value as NavigationMenu['location'] })}><option value="header">Header</option><option value="footer">Footer</option></Select><Button variant="secondary" onClick={createMenu}><Plus className="size-4" /> New menu</Button></div>
    <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]"><Card className="p-5"><div className="grid gap-2">{menu.items.map((item,index) => <div className="border border-[var(--color-border)]" key={item.id}><div className="flex items-center gap-2 p-3"><div className="grid size-8 place-items-center bg-[var(--color-background)] text-xs">{index + 1}</div><button className="min-w-0 flex-1 text-left" onClick={() => editItem(item)}><p className="truncate text-sm font-semibold">{item.label}</p><p className="truncate text-xs text-[var(--color-text-muted)]">{item.linkType} · {item.href}</p></button><Switch label="" checked={item.enabled} onChange={(enabled) => updateTop(item.id, { enabled })} /><IconButton label="Move up" className="size-8" disabled={index === 0} onClick={() => move(index,-1)}><ChevronUp className="size-4" /></IconButton><IconButton label="Move down" className="size-8" disabled={index === menu.items.length - 1} onClick={() => move(index,1)}><ChevronDown className="size-4" /></IconButton><IconButton label="Edit item" className="size-8" onClick={() => editItem(item)}><Edit3 className="size-4" /></IconButton><IconButton label="Delete item" className="size-8 text-[var(--color-error)]" onClick={() => setDeleting(item)}><Trash2 className="size-4" /></IconButton></div>{item.children?.map((child) => <div className="ml-8 flex items-center gap-2 border-t border-[var(--color-border)] bg-[var(--color-background)] p-3" key={child.id}><CornerDownRight className="size-4 text-[var(--color-text-muted)]" /><button className="min-w-0 flex-1 text-left" onClick={() => editItem(child,item.id)}><p className="text-sm font-semibold">{child.label}</p><p className="truncate text-xs text-[var(--color-text-muted)]">{child.href}</p></button><IconButton label="Edit submenu item" className="size-8" onClick={() => editItem(child,item.id)}><Edit3 className="size-4" /></IconButton><IconButton label="Delete submenu item" className="size-8" onClick={() => setDeleting(child)}><Trash2 className="size-4" /></IconButton></div>)}</div>)}{!menu.items.length && <div className="border border-dashed border-[var(--color-border)] p-10 text-center text-sm text-[var(--color-text-muted)]">This menu has no items.</div>}</div></Card>
      <Card className="self-start p-5 lg:sticky lg:top-24"><h2 className="font-semibold">{form.id ? 'Edit menu item' : 'Add menu item'}</h2><div className="mt-4 grid gap-4"><Input label="Label" value={form.label} onChange={(event) => setForm({ ...form, label: event.target.value })} placeholder="Summer edit" /><Select label="Link type" value={form.linkType} onChange={(event) => setForm({ ...form, linkType: event.target.value as LinkType })}><option value="home">Home</option><option value="category">Category</option><option value="collection">Collection</option><option value="product">Product</option><option value="page">Custom page</option><option value="external">External URL</option></Select><Input label="Link" value={form.href} onChange={(event) => setForm({ ...form, href: event.target.value })} /><Select label="Parent item" value={form.parentId} onChange={(event) => setForm({ ...form, parentId: event.target.value })}><option value="">Top level</option>{menu.items.filter((item) => item.id !== form.id).map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</Select><Button onClick={saveItem}>{form.id ? <Edit3 className="size-4" /> : <Plus className="size-4" />}{form.id ? 'Update item' : 'Add item'}</Button>{form.id && <Button variant="ghost" onClick={() => setForm(emptyForm)}>Cancel editing</Button>}</div></Card></div>
    <ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} onConfirm={() => { if (deleting) removeItem(deleting) }} title="Delete menu item?" description="Nested children are removed with a top-level item." confirmLabel="Delete item" destructive />
  </div>
}
