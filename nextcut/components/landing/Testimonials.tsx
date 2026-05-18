'use client'

import { useState, useEffect, useCallback } from 'react'
import { Storefront, Star, CaretLeft, CaretRight } from '@phosphor-icons/react'

const testimonials = [
  {
    text:   '"Antes se nos iban mensajes y perdíamos citas. Ahora el chatbot responde al instante y la agenda se llena sola."',
    name:   'Carlos Ríos',
    role:   'Dueño, North Cut',
    initials: 'CR',
  },
  {
    text:   '"En una semana tuvimos todo ordenado: servicios, horarios y recordatorios. Bajamos las ausencias y mejoró el flujo."',
    name:   'Marta Gómez',
    role:   'Gerente, The Block',
    initials: 'MG',
  },
  {
    text:   '"La reprogramación automática es oro. El cliente cambia el horario sin que mi equipo pierda tiempo."',
    name:   'Luis Pardo',
    role:   'Co-fundador, Real Barber',
    initials: 'LP',
  },
  {
    text:   '"Los reportes nos mostraron las horas pico y ajustamos turnos. Vendemos más sin saturar."',
    name:   'Andrea López',
    role:   'Administradora, Distrito 5',
    initials: 'AL',
  },
  {
    text:   '"Implementación rápida y soporte cercano. Ya no dependemos del teléfono para agendar."',
    name:   'Roberto Medina',
    role:   'Dueño, Studio 21',
    initials: 'RM',
  },
]

export default function Testimonials() {
  const [current, setCurrent] = useState(0)

  const goTo = useCallback((index: number) => {
    setCurrent((index + testimonials.length) % testimonials.length)
  }, [])

  useEffect(() => {
    const interval = setInterval(() => goTo(current + 1), 6000)
    return () => clearInterval(interval)
  }, [current, goTo])

  /* Swipe */
  let touchStartX = 0
  const onTouchStart = (e: React.TouchEvent) => { touchStartX = e.touches[0].clientX }
  const onTouchEnd   = (e: React.TouchEvent) => {
    const diff = touchStartX - e.changedTouches[0].clientX
    if (Math.abs(diff) > 50) goTo(diff > 0 ? current + 1 : current - 1)
  }

  return (
    <section id="testimonials" className="testimonials section">
      <div className="container">
        <div className="section-header" data-animate="fade-up">
          <span className="section-tag">
            <Storefront size={16} /> Casos reales
          </span>
          <h2 className="section-title">
            Lo que dicen las <span className="text-gradient">barberías</span>
          </h2>
        </div>

        <div
          className="testimonial-carousel"
          data-animate="fade-up"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <div className="testimonial-track">
            {testimonials.map((t, i) => (
              <div
                key={t.name}
                className={`testimonial-slide${i === current ? ' active' : ''}`}
              >
                <div className="testimonial-card">
                  <div className="testimonial-stars">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <Star key={j} size={18} weight="fill" />
                    ))}
                  </div>
                  <p className="testimonial-text">{t.text}</p>
                  <div className="testimonial-author">
                    <div className="author-avatar">{t.initials}</div>
                    <div>
                      <h4 className="author-name">{t.name}</h4>
                      <span className="author-since">{t.role}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button className="carousel-btn carousel-prev" aria-label="Anterior" onClick={() => goTo(current - 1)}>
            <CaretLeft size={20} />
          </button>
          <button className="carousel-btn carousel-next" aria-label="Siguiente" onClick={() => goTo(current + 1)}>
            <CaretRight size={20} />
          </button>

          <div className="carousel-dots">
            {testimonials.map((_, i) => (
              <button
                key={i}
                className={`carousel-dot${i === current ? ' active' : ''}`}
                aria-label={`Testimonio ${i + 1}`}
                onClick={() => goTo(i)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
