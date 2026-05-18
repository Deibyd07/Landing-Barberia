'use client'

import { Suspense, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Scissors, Check, ArrowLeft, ArrowRight, CheckCircle } from 'lucide-react'

type Plan = 'starter' | 'pro' | 'scale'

const INFO_PLAN: Record<Plan, { nombre: string; precio: number; features: string[] }> = {
  starter: {
    nombre: 'Starter',
    precio: 49,
    features: ['1 punto de venta', 'Chatbot 24/7', 'Hasta 300 citas/mes', 'Recordatorios automáticos'],
  },
  pro: {
    nombre: 'Pro',
    precio: 99,
    features: ['Hasta 3 puntos de venta', 'Citas ilimitadas', 'Señal online', 'Reportes avanzados'],
  },
  scale: {
    nombre: 'Scale',
    precio: 199,
    features: ['Puntos de venta ilimitados', 'Pago completo online', 'API de integración', 'Onboarding personalizado'],
  },
}

// ── Stepper visual ────────────────────────────────────────────────────────────
function Stepper({ paso }: { paso: number }) {
  const pasos = ['Datos', 'Plan', 'Confirmación']
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0, marginBottom: 40 }}>
      {pasos.map((label, i) => {
        const num      = i + 1
        const activo   = num === paso
        const completado = num < paso
        return (
          <div key={label} style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <div style={{
                width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: completado ? '#34d399' : activo ? '#dbb765' : 'rgba(255,255,255,0.06)',
                border: activo ? '2px solid #dbb765' : completado ? '2px solid #34d399' : '1px solid rgba(255,255,255,0.1)',
                fontSize: 13, fontWeight: 700,
                color: completado || activo ? '#060609' : 'rgba(253,252,249,0.3)',
              }}>
                {completado ? <Check size={14} strokeWidth={3} /> : num}
              </div>
              <span style={{ fontSize: 11, fontWeight: 500, color: activo ? '#dbb765' : completado ? '#34d399' : 'rgba(253,252,249,0.3)' }}>
                {label}
              </span>
            </div>
            {i < pasos.length - 1 && (
              <div style={{ width: 60, height: 1, background: i < paso - 1 ? '#34d399' : 'rgba(255,255,255,0.1)', margin: '0 8px 20px' }} />
            )}
          </div>
        )
      })}
    </div>
  )
}

// ── Campo de formulario ───────────────────────────────────────────────────────
function Campo({ label, value, onChange, type = 'text', placeholder, required }: {
  label: string; value: string; onChange: (v: string) => void
  type?: string; placeholder?: string; required?: boolean
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label style={{ fontSize: 12, fontWeight: 600, color: 'rgba(253,252,249,0.5)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        {label}{required && <span style={{ color: '#f87171', marginLeft: 3 }}>*</span>}
      </label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        style={{
          background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 9, padding: '11px 14px', color: '#fdfcf9', fontSize: 14,
          outline: 'none', fontFamily: 'inherit', width: '100%', boxSizing: 'border-box',
        }}
        onFocus={e => { e.target.style.borderColor = 'rgba(219,183,101,0.45)'; e.target.style.boxShadow = '0 0 0 3px rgba(219,183,101,0.08)' }}
        onBlur={e  => { e.target.style.borderColor = 'rgba(255,255,255,0.1)';  e.target.style.boxShadow = 'none' }}
      />
    </div>
  )
}

// ── Contenido principal con useSearchParams ───────────────────────────────────
function ContenidoOnboarding() {
  const searchParams = useSearchParams()
  const planInicial  = (searchParams.get('plan') ?? 'starter') as Plan

  const [paso,  setPaso]  = useState(1)
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  // Datos paso 1
  const [nombre,      setNombre]      = useState('')
  const [responsable, setResponsable] = useState('')
  const [email,       setEmail]       = useState('')
  const [telefono,    setTelefono]    = useState('')
  const [ciudad,      setCiudad]      = useState('')

  // Datos paso 2
  const [plan, setPlan] = useState<Plan>(planInicial)
  const [aceptaTerminos, setAceptaTerminos] = useState(false)
  const [aceptaRgpd,     setAceptaRgpd]     = useState(false)

  const planInfo = INFO_PLAN[plan]

  function validarPaso1() {
    if (!nombre.trim())      return 'El nombre de la barbería es obligatorio.'
    if (!responsable.trim()) return 'El nombre del responsable es obligatorio.'
    if (!email.trim() || !email.includes('@')) return 'Introduce un email válido.'
    if (!telefono.trim())    return 'El teléfono es obligatorio.'
    if (!ciudad.trim())      return 'La ciudad es obligatoria.'
    return ''
  }

  function avanzar() {
    setError('')
    if (paso === 1) {
      const err = validarPaso1()
      if (err) { setError(err); return }
    }
    setPaso(p => p + 1)
  }

  async function enviarSolicitud() {
    if (!aceptaTerminos || !aceptaRgpd) {
      setError('Debes aceptar los términos y la política de privacidad.')
      return
    }
    setError('')
    setEnviando(true)
    try {
      const res = await fetch('/api/onboarding', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ nombre, responsable, email, telefono, ciudad, plan }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error ?? 'Error al enviar la solicitud.'); return }
      setPaso(3)
    } catch {
      setError('Error de conexión. Por favor, inténtalo de nuevo.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div style={{ maxWidth: 520, margin: '0 auto', padding: '48px 24px 80px' }}>

      {/* Logo */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 40 }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <div style={{ width: 34, height: 34, background: 'linear-gradient(135deg,#dbb765,#f2d999)', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Scissors size={16} color="#060609" />
          </div>
          <span style={{ color: '#fdfcf9', fontFamily: 'var(--font-fraunces,serif)', fontSize: 17, fontWeight: 600 }}>Next Cut</span>
        </Link>
      </div>

      {/* Stepper (oculto en paso 3) */}
      {paso < 3 && <Stepper paso={paso} />}

      {/* ── PASO 1: Datos de la barbería ── */}
      {paso === 1 && (
        <div>
          <h1 style={{ color: '#fdfcf9', fontFamily: 'var(--font-fraunces,serif)', fontSize: 26, fontWeight: 600, margin: '0 0 6px', textAlign: 'center' }}>
            Cuéntanos sobre tu barbería
          </h1>
          <p style={{ color: 'rgba(253,252,249,0.4)', fontSize: 14, textAlign: 'center', margin: '0 0 32px' }}>
            Solo te llevará 2 minutos.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Campo label="Nombre de la barbería" value={nombre} onChange={setNombre} placeholder="Ej: Barbería El Rincón" required />
            <Campo label="Nombre del responsable" value={responsable} onChange={setResponsable} placeholder="Tu nombre completo" required />
            <Campo label="Email de contacto" value={email} onChange={setEmail} type="email" placeholder="tu@email.com" required />
            <Campo label="Teléfono / WhatsApp del negocio" value={telefono} onChange={setTelefono} type="tel" placeholder="+34 600 000 000" required />
            <Campo label="Ciudad" value={ciudad} onChange={setCiudad} placeholder="Madrid, Barcelona, Sevilla…" required />
          </div>

          {error && <p style={{ color: '#f87171', fontSize: 13, marginTop: 12, textAlign: 'center' }}>{error}</p>}

          <button
            onClick={avanzar}
            style={{ width: '100%', marginTop: 24, background: 'linear-gradient(135deg,#dbb765,#f2d999)', color: '#060609', border: 'none', borderRadius: 10, padding: '14px', fontSize: 14, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontFamily: 'inherit' }}
          >
            Siguiente <ArrowRight size={16} />
          </button>
        </div>
      )}

      {/* ── PASO 2: Confirmar plan ── */}
      {paso === 2 && (
        <div>
          <h1 style={{ color: '#fdfcf9', fontFamily: 'var(--font-fraunces,serif)', fontSize: 26, fontWeight: 600, margin: '0 0 6px', textAlign: 'center' }}>
            Confirma tu plan
          </h1>
          <p style={{ color: 'rgba(253,252,249,0.4)', fontSize: 14, textAlign: 'center', margin: '0 0 28px' }}>
            Puedes cambiarlo en cualquier momento.
          </p>

          {/* Selector de plan */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
            {(['starter', 'pro', 'scale'] as Plan[]).map(p => (
              <button
                key={p}
                onClick={() => setPlan(p)}
                style={{
                  flex: 1, padding: '10px 8px', borderRadius: 9, border: plan === p ? '1px solid #dbb765' : '1px solid rgba(255,255,255,0.1)',
                  background: plan === p ? 'rgba(219,183,101,0.1)' : 'rgba(255,255,255,0.03)',
                  color: plan === p ? '#dbb765' : 'rgba(253,252,249,0.5)',
                  fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s',
                }}
              >
                {INFO_PLAN[p].nombre}
              </button>
            ))}
          </div>

          {/* Detalles del plan */}
          <div style={{ background: 'rgba(219,183,101,0.05)', border: '1px solid rgba(219,183,101,0.2)', borderRadius: 14, padding: '20px 22px', marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 16 }}>
              <span style={{ color: '#fdfcf9', fontFamily: 'var(--font-fraunces,serif)', fontSize: 36, fontWeight: 600 }}>{planInfo.precio}€</span>
              <span style={{ color: 'rgba(253,252,249,0.4)', fontSize: 14 }}>/mes</span>
              <span style={{ marginLeft: 'auto', background: 'rgba(52,211,153,0.15)', color: '#34d399', fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20 }}>14 días gratis</span>
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
              {planInfo.features.map(f => (
                <li key={f} style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                  <Check size={13} color="#34d399" strokeWidth={3} />
                  <span style={{ color: 'rgba(253,252,249,0.7)', fontSize: 13 }}>{f}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Checkboxes */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
            {[
              { id: 'terminos', valor: aceptaTerminos, set: setAceptaTerminos, texto: 'He leído y acepto los términos y condiciones del servicio.' },
              { id: 'rgpd',     valor: aceptaRgpd,     set: setAceptaRgpd,     texto: 'Acepto el tratamiento de mis datos según la política de privacidad (RGPD).' },
            ].map(({ id, valor, set, texto }) => (
              <label key={id} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer' }}>
                <div
                  onClick={() => set(!valor)}
                  style={{ width: 18, height: 18, borderRadius: 5, border: valor ? '2px solid #dbb765' : '1px solid rgba(255,255,255,0.2)', background: valor ? '#dbb765' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1, cursor: 'pointer', transition: 'all 0.15s' }}
                >
                  {valor && <Check size={11} color="#060609" strokeWidth={3} />}
                </div>
                <span style={{ color: 'rgba(253,252,249,0.55)', fontSize: 12.5, lineHeight: 1.5 }} onClick={() => set(!valor)}>{texto}</span>
              </label>
            ))}
          </div>

          {error && <p style={{ color: '#f87171', fontSize: 13, marginBottom: 12, textAlign: 'center' }}>{error}</p>}

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              onClick={() => { setPaso(1); setError('') }}
              style={{ padding: '13px 18px', background: 'transparent', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, color: 'rgba(253,252,249,0.5)', fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'inherit' }}
            >
              <ArrowLeft size={14} /> Volver
            </button>
            <button
              onClick={enviarSolicitud}
              disabled={enviando}
              style={{ flex: 1, background: 'linear-gradient(135deg,#dbb765,#f2d999)', color: '#060609', border: 'none', borderRadius: 10, padding: '13px', fontSize: 14, fontWeight: 700, cursor: enviando ? 'not-allowed' : 'pointer', opacity: enviando ? 0.7 : 1, fontFamily: 'inherit' }}
            >
              {enviando ? 'Enviando…' : 'Solicitar acceso gratuito'}
            </button>
          </div>
        </div>
      )}

      {/* ── PASO 3: Confirmación ── */}
      {paso === 3 && (
        <div style={{ textAlign: 'center', padding: '20px 0' }}>
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'rgba(52,211,153,0.12)', border: '2px solid rgba(52,211,153,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
            <CheckCircle size={32} color="#34d399" />
          </div>

          <h1 style={{ color: '#fdfcf9', fontFamily: 'var(--font-fraunces,serif)', fontSize: 28, fontWeight: 600, margin: '0 0 12px', lineHeight: 1.3 }}>
            ¡Solicitud recibida!
          </h1>
          <p style={{ color: 'rgba(253,252,249,0.55)', fontSize: 15, lineHeight: 1.7, margin: '0 0 32px' }}>
            Te contactaremos en menos de 24 horas para activar tu chatbot y empezar la prueba gratuita de 14 días.
          </p>

          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, padding: '18px 22px', marginBottom: 32, textAlign: 'left' }}>
            {[
              ['Barbería',    nombre],
              ['Plan',        `${INFO_PLAN[plan].nombre} — ${INFO_PLAN[plan].precio} €/mes`],
              ['Contacto',    email],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', gap: 12, padding: '9px 0', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <span style={{ color: 'rgba(253,252,249,0.35)', fontSize: 12.5, minWidth: 90 }}>{k}</span>
                <span style={{ color: '#fdfcf9', fontSize: 12.5, fontWeight: 600 }}>{v}</span>
              </div>
            ))}
          </div>

          <Link
            href="/"
            style={{ display: 'inline-block', color: 'rgba(253,252,249,0.4)', fontSize: 13, textDecoration: 'none' }}
          >
            ← Volver a la página principal
          </Link>
        </div>
      )}

    </div>
  )
}

// ── Página exportada (Suspense obligatorio para useSearchParams) ──────────────
export default function OnboardingPage() {
  return (
    <main style={{ minHeight: '100vh', background: '#060609', fontFamily: 'var(--font-manrope, sans-serif)' }}>
      <Suspense fallback={
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
          <div style={{ width: 32, height: 32, border: '2px solid rgba(219,183,101,0.3)', borderTopColor: '#dbb765', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        </div>
      }>
        <ContenidoOnboarding />
      </Suspense>
    </main>
  )
}
