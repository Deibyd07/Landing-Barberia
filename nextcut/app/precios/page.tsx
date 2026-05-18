import Link from 'next/link'
import { Check, Scissors } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Precios · Next Cut Agency',
  description: 'Elige el plan que mejor se adapta a tu barbería. Empieza gratis 14 días, sin tarjeta de crédito.',
}

type Plan = {
  id:       'starter' | 'pro' | 'scale'
  nombre:   string
  precio:   number
  destacado: boolean
  features: string[]
}

const PLANES: Plan[] = [
  {
    id: 'starter',
    nombre: 'Starter',
    precio: 49,
    destacado: false,
    features: [
      '1 punto de venta',
      'Chatbot de WhatsApp 24/7',
      'Hasta 300 citas al mes',
      'Recordatorios automáticos',
      'Panel de administración',
      'Soporte por email',
    ],
  },
  {
    id: 'pro',
    nombre: 'Pro',
    precio: 99,
    destacado: true,
    features: [
      'Hasta 3 puntos de venta',
      'Todo lo del plan Starter',
      'Citas ilimitadas',
      'Señal online al reservar',
      'Reportes avanzados',
      'Soporte prioritario',
    ],
  },
  {
    id: 'scale',
    nombre: 'Scale',
    precio: 199,
    destacado: false,
    features: [
      'Puntos de venta ilimitados',
      'Todo lo del plan Pro',
      'Pago completo online',
      'API de integraciones',
      'Onboarding personalizado',
      'Soporte 24/7',
    ],
  },
]

export default function PreciosPage() {
  return (
    <main style={{ minHeight: '100vh', background: '#060609', fontFamily: 'var(--font-manrope, sans-serif)' }}>

      {/* ── Navbar mínimo ─────────────────────────────────── */}
      <nav style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)', maxWidth: 1100, margin: '0 auto' }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <div style={{ width: 32, height: 32, background: 'linear-gradient(135deg,#dbb765,#f2d999)', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Scissors size={15} color="#060609" />
          </div>
          <span style={{ color: '#fdfcf9', fontFamily: 'var(--font-fraunces, serif)', fontSize: 16, fontWeight: 600 }}>Next Cut</span>
        </Link>
        <Link href="/sign-in" style={{ color: 'rgba(253,252,249,0.5)', fontSize: 13, textDecoration: 'none' }}>
          Acceder →
        </Link>
      </nav>

      {/* ── Hero ──────────────────────────────────────────── */}
      <section style={{ textAlign: 'center', padding: '72px 24px 56px', maxWidth: 640, margin: '0 auto' }}>
        <div style={{ display: 'inline-block', background: 'rgba(219,183,101,0.1)', border: '1px solid rgba(219,183,101,0.25)', borderRadius: 20, padding: '5px 16px', marginBottom: 24 }}>
          <span style={{ color: '#dbb765', fontSize: 12, fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase' }}>
            14 días gratis · Sin tarjeta
          </span>
        </div>
        <h1 style={{ color: '#fdfcf9', fontFamily: 'var(--font-fraunces, serif)', fontSize: 'clamp(32px,5vw,52px)', fontWeight: 600, lineHeight: 1.15, margin: '0 0 16px' }}>
          Precios simples y transparentes
        </h1>
        <p style={{ color: 'rgba(253,252,249,0.5)', fontSize: 16, lineHeight: 1.7, margin: 0 }}>
          Elige el plan que mejor se adapta a tu negocio. Empieza la prueba gratuita hoy, sin compromiso.
        </p>
      </section>

      {/* ── Planes ────────────────────────────────────────── */}
      <section style={{ maxWidth: 1060, margin: '0 auto', padding: '0 24px 96px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: 20, alignItems: 'start' }}>
        {PLANES.map(plan => (
          <div
            key={plan.id}
            style={{
              background:   plan.destacado ? 'rgba(219,183,101,0.06)' : 'rgba(255,255,255,0.02)',
              border:       plan.destacado ? '1px solid rgba(219,183,101,0.35)' : '1px solid rgba(255,255,255,0.08)',
              borderRadius: 20,
              padding:      '32px 28px',
              position:     'relative',
              transform:    plan.destacado ? 'scale(1.03)' : 'none',
            }}
          >
            {/* Badge más popular */}
            {plan.destacado && (
              <div style={{ position: 'absolute', top: -13, left: '50%', transform: 'translateX(-50%)', background: 'linear-gradient(135deg,#dbb765,#f2d999)', borderRadius: 20, padding: '4px 16px', whiteSpace: 'nowrap' }}>
                <span style={{ color: '#060609', fontSize: 11, fontWeight: 800, letterSpacing: '0.07em', textTransform: 'uppercase' }}>Más popular</span>
              </div>
            )}

            {/* Nombre y precio */}
            <p style={{ color: 'rgba(253,252,249,0.5)', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 12px' }}>
              {plan.nombre}
            </p>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 28 }}>
              <span style={{ color: '#fdfcf9', fontFamily: 'var(--font-fraunces, serif)', fontSize: 48, fontWeight: 600, lineHeight: 1 }}>
                {plan.precio}€
              </span>
              <span style={{ color: 'rgba(253,252,249,0.4)', fontSize: 14 }}>/mes</span>
            </div>

            {/* Features */}
            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 32px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              {plan.features.map(f => (
                <li key={f} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <div style={{ width: 18, height: 18, borderRadius: '50%', background: 'rgba(52,211,153,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 }}>
                    <Check size={10} color="#34d399" strokeWidth={3} />
                  </div>
                  <span style={{ color: 'rgba(253,252,249,0.7)', fontSize: 13.5, lineHeight: 1.5 }}>{f}</span>
                </li>
              ))}
            </ul>

            {/* CTA */}
            <Link
              href={`/onboarding?plan=${plan.id}`}
              style={{
                display:        'block',
                textAlign:      'center',
                background:     plan.destacado ? 'linear-gradient(135deg,#dbb765,#f2d999)' : 'transparent',
                color:          plan.destacado ? '#060609' : '#dbb765',
                border:         plan.destacado ? 'none' : '1px solid rgba(219,183,101,0.35)',
                borderRadius:   10,
                padding:        '13px 20px',
                fontSize:       13.5,
                fontWeight:     700,
                textDecoration: 'none',
                transition:     'opacity 0.15s',
              }}
            >
              Empezar prueba gratuita 14 días
            </Link>
          </div>
        ))}
      </section>

      {/* ── Footer mínimo ─────────────────────────────────── */}
      <footer style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '24px', textAlign: 'center' }}>
        <p style={{ color: 'rgba(253,252,249,0.25)', fontSize: 12, margin: 0 }}>
          © 2025 Next Cut Agency · Sin permanencia · Cancela cuando quieras
        </p>
      </footer>
    </main>
  )
}
