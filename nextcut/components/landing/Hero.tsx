'use client'

import { useEffect } from 'react'
import Image from 'next/image'
import { WhatsappLogo, ArrowRight } from '@phosphor-icons/react'

export default function Hero() {
  useEffect(() => {
    const handleScroll = () => {
      const img = document.querySelector<HTMLElement>('.hero-bg-img')
      if (img) img.style.transform = `scale(1.05) translateY(${window.scrollY * 0.15}px)`
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <section id="hero" className="hero">
      <div className="hero-bg">
        <Image
          src="/images/hero-bg.png"
          alt="Herramientas de barbería"
          fill
          priority
          className="hero-bg-img"
          style={{ objectFit: 'cover' }}
        />
        <div className="hero-overlay" />
      </div>

      <div className="hero-content">
        <h1 className="hero-title" data-animate="fade-up">
          Haz crecer tu barbería{' '}
          <br />
          <span className="text-gradient">con automatización de citas</span>
        </h1>

        <p className="hero-subtitle" data-animate="fade-up" data-delay="200">
          Atiende 24/7, reduce ausencias y ordena el flujo de trabajo en tu barbería en días.
        </p>

        <div className="hero-actions" data-animate="fade-up" data-delay="400">
          <a href="#pricing" className="btn btn-primary btn-glow">
            Empieza 14 días gratis
          </a>
          <a href="#services" className="btn btn-outline">
            Ver cómo funciona <ArrowRight size={18} />
          </a>
        </div>

        <div className="hero-stats" data-animate="fade-up" data-delay="600">
          <div className="stat">
            <span className="stat-number" data-count="180">0</span>
            <span className="stat-plus">+</span>
            <span className="stat-label">Barberías activas</span>
          </div>
          <div className="stat-divider" />
          <div className="stat">
            <span className="stat-number" data-count="12400">0</span>
            <span className="stat-label">Citas automatizadas/mes</span>
          </div>
          <div className="stat-divider" />
          <div className="stat">
            <span className="stat-number" data-count="18">0</span>
            <span className="stat-label">Horas ahorradas/semana</span>
          </div>
        </div>
      </div>

      <div className="hero-scroll-indicator">
        <span>Scroll</span>
        <div className="scroll-line" />
      </div>
    </section>
  )
}
