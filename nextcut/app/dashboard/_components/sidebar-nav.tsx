'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Store, Settings, CreditCard, BarChart3, Calendar, Users, Scissors } from 'lucide-react'

const navLinks = [
  { href: '/dashboard',                   label: 'Resumen',       icon: LayoutDashboard },
  { href: '/dashboard/barberias',         label: 'Barberías',     icon: Store },
  { href: '/dashboard/barberos',          label: 'Barberos',      icon: Scissors },
  { href: '/dashboard/citas',             label: 'Citas',         icon: Calendar },
  { href: '/dashboard/clientes',          label: 'Clientes',      icon: Users },
  { href: '/dashboard/suscripciones',     label: 'Suscripciones', icon: CreditCard },
  { href: '/dashboard/reportes',          label: 'Reportes',      icon: BarChart3 },
  { href: '/dashboard/configuracion',     label: 'Configuración', icon: Settings },
]

export function SidebarNav() {
  const pathname = usePathname()

  return (
    <nav className="sidebar-nav">
      {navLinks.map(({ href, label, icon: Icon }) => {
        const activo = href === '/dashboard'
          ? pathname === '/dashboard'
          : pathname.startsWith(href)
        return (
          <Link
            key={href}
            href={href}
            prefetch={true}
            className={`sidebar-link${activo ? ' sidebar-link--active' : ''}`}
          >
            <Icon size={16} strokeWidth={1.8} />
            <span>{label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
