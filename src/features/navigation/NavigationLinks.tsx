import { Link, NavLink } from 'react-router-dom'
import type { NavigationItem } from '../../types/domain'

export function NavigationLinks({ items }: { items: NavigationItem[] }) {
  return <>{items.filter((item) => item.enabled).map((item) => (
    <div className="group relative" key={item.id}>
      <NavLink to={item.href} className="py-7 text-sm font-medium hover:text-[var(--color-accent)]">{item.label}</NavLink>
      {item.children?.some((child) => child.enabled) ? (
        <div className="invisible absolute left-0 top-12 min-w-48 border border-[var(--color-border)] bg-[var(--color-surface)] p-2 opacity-0 shadow-lg transition group-hover:visible group-hover:opacity-100">
          {item.children.filter((child) => child.enabled).map((child) => <Link className="block px-3 py-2 text-sm hover:bg-black/5" key={child.id} to={child.href}>{child.label}</Link>)}
        </div>
      ) : null}
    </div>
  ))}</>
}
