'use client'

import { useEffect } from 'react'

export default function CounterInit() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement
            const target = parseInt(el.dataset.count ?? '0', 10)
            const duration = 2000
            const start = performance.now()

            const animate = (now: number) => {
              const progress = Math.min((now - start) / duration, 1)
              const eased = 1 - Math.pow(1 - progress, 3)
              el.textContent = Math.floor(eased * target).toLocaleString('es-ES')
              if (progress < 1) requestAnimationFrame(animate)
            }

            requestAnimationFrame(animate)
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.5 }
    )

    document.querySelectorAll('[data-count]').forEach((el) => observer.observe(el))

    return () => observer.disconnect()
  }, [])

  return null
}
