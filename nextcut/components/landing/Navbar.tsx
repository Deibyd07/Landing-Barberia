'use client'

import { useEffect, useState } from 'react'
import { Logo } from '@/components/ui/logo'

const links = [
  { href: '#hero',         label: 'Inicio' },
  { href: '#about',        label: 'Solución' },
  { href: '#services',     label: 'Funcionalidades' },
  { href: '#pricing',      label: 'Precios' },
  { href: '#testimonials', label: 'Casos' },
  { href: '#contact',      label: 'Contacto' },
]

export default function Navbar() {
  const [scrolled,    setScrolled]    = useState(false)
  const [menuOpen,    setMenuOpen]    = useState(false)
  const [activeSection, setActiveSection] = useState('hero')

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 50)

      const scrollY = window.scrollY + 120
      document.querySelectorAll<HTMLElement>('section[id]').forEach((section) => {
        const top    = section.offsetTop
        const height = section.offsetHeight
        if (scrollY >= top && scrollY < top + height) {
          setActiveSection(section.id)
        }
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const closeMenu = () => setMenuOpen(false)

  return (
    <nav id="navbar" className={`navbar${scrolled ? ' scrolled' : ''}`}>
      <div className="nav-container">
        <a href="#hero" className="nav-logo">
          <Logo size="sm" bg={false} style={{ height: '52px', width: 'auto' }} />
        </a>

        <ul className={`nav-links${menuOpen ? ' open' : ''}`} id="navLinks">
          {links.map(({ href, label }) => (
            <li key={href}>
              <a
                href={href}
                className={`nav-link${activeSection === href.slice(1) ? ' active' : ''}`}
                onClick={closeMenu}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>

        <a href="#pricing" className="nav-cta">Empieza 14 días gratis</a>

        <button
          className={`nav-toggle${menuOpen ? ' active' : ''}`}
          id="navToggle"
          aria-label="Abrir menú"
          onClick={() => setMenuOpen((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </nav>
  )
}
