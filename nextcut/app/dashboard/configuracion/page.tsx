'use client'

import { useEffect, useState } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { CheckCircle, XCircle, User, CreditCard, Bell, Plug } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'

type DatosConfig = {
  usuario:      { nombre: string; email: string }
  integraciones: { stripe: boolean; twilio: boolean; openrouter: boolean; anthropic: boolean }
  config:        { precio_starter: string; precio_pro: string; precio_scale: string; email_alertas: string }
  tablaExiste:   boolean
}

function SeccionCard({ titulo, icono: Icono, children }: {
  titulo: string; icono: React.ElementType; children: React.ReactNode
}) {
  return (
    <div className="seccion-card">
      <div className="seccion-header">
        <div className="seccion-icon"><Icono size={15} /></div>
        <h2 className="seccion-titulo">{titulo}</h2>
      </div>
      {children}
    </div>
  )
}

function IntegracionRow({ nombre, activa, descripcion }: {
  nombre: string; activa: boolean; descripcion: string
}) {
  return (
    <div className="integracion-row">
      <div style={{ flex: 1 }}>
        <p className="integracion-nombre">{nombre}</p>
        <p className="integracion-desc">{descripcion}</p>
      </div>
      <div className={`integracion-badge ${activa ? 'integracion-badge--ok' : 'integracion-badge--ko'}`}>
        {activa
          ? <><CheckCircle size={13} /> Conectado</>
          : <><XCircle size={13} /> Sin configurar</>}
      </div>
    </div>
  )
}

export default function ConfiguracionPage() {
  const [datos, setDatos]         = useState<DatosConfig | null>(null)
  const [cargando, setCargando]   = useState(true)

  // Estado de formularios
  const [precioStarter, setPrecioStarter] = useState('')
  const [precioPro, setPrecioPro]         = useState('')
  const [precioScale, setPrecioScale]     = useState('')
  const [emailAlertas, setEmailAlertas]   = useState('')
  const [guardando, setGuardando]         = useState<string | null>(null)
  const [mensaje, setMensaje]             = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/dashboard/configuracion')
      .then(r => r.ok ? r.json() : null)
      .then((d: DatosConfig | null) => {
        setDatos(d)
        if (d) {
          setPrecioStarter(d.config.precio_starter)
          setPrecioPro(d.config.precio_pro)
          setPrecioScale(d.config.precio_scale)
          setEmailAlertas(d.config.email_alertas)
        }
        setCargando(false)
      })
  }, [])

  async function guardarConfig(payload: Record<string, string>, seccion: string) {
    setGuardando(seccion)
    setMensaje(null)
    const res = await fetch('/api/dashboard/configuracion', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (res.ok) {
      setMensaje('Guardado correctamente.')
    } else {
      const err = await res.json()
      setMensaje(err.error ?? 'Error al guardar.')
    }
    setGuardando(null)
    setTimeout(() => setMensaje(null), 4000)
  }

  return (
    <div>
      {/* Cabecera */}
      <div style={{ marginBottom: 28 }}>
        <h1 className="dash-title">Configuración</h1>
        <p className="dash-subtitle">Ajustes generales del sistema</p>
      </div>

      {/* Toast de estado */}
      {mensaje && (
        <div className={`toast-msg ${mensaje.includes('Error') || mensaje.includes('tabla') ? 'toast-msg--error' : 'toast-msg--ok'}`}>
          {mensaje}
        </div>
      )}

      <div className="config-grid">

        {/* ── Mi cuenta ─────────────────────────────────────────── */}
        <SeccionCard titulo="Mi cuenta" icono={User}>
          {cargando ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Skeleton className="h-14 bg-white/5 rounded-lg" />
              <Skeleton className="h-14 bg-white/5 rounded-lg" />
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="campo-readonly">
                <Label className="campo-label">Nombre</Label>
                <p className="campo-valor">{datos?.usuario.nombre || '—'}</p>
              </div>
              <div className="campo-readonly">
                <Label className="campo-label">Correo electrónico</Label>
                <p className="campo-valor">{datos?.usuario.email || '—'}</p>
              </div>
              <p className="campo-nota">Los datos de cuenta se gestionan desde el panel de Clerk.</p>
            </div>
          )}
        </SeccionCard>

        {/* ── Planes ────────────────────────────────────────────── */}
        <SeccionCard titulo="Precios de los planes" icono={CreditCard}>
          {!cargando && datos && !datos.tablaExiste && (
            <div className="aviso-tabla">
              <p style={{ margin: '0 0 8px', fontWeight: 600 }}>La tabla <code>configuracion</code> no existe aún.</p>
              <p style={{ margin: '0 0 10px', color: 'rgba(253,252,249,0.5)', fontSize: 12 }}>
                Ejecuta este SQL en Supabase → SQL Editor:
              </p>
              <pre className="sql-snippet">{`CREATE TABLE configuracion (
  clave TEXT PRIMARY KEY,
  valor TEXT NOT NULL
);
INSERT INTO configuracion (clave, valor) VALUES
  ('precio_starter', '49'),
  ('precio_pro', '99'),
  ('precio_scale', '199'),
  ('email_alertas', '');`}</pre>
            </div>
          )}
          <div className="planes-grid">
            {[
              { label: 'Starter (€/mes)', value: precioStarter, set: setPrecioStarter, clave: 'precio_starter' },
              { label: 'Pro (€/mes)',     value: precioPro,     set: setPrecioPro,     clave: 'precio_pro'     },
              { label: 'Scale (€/mes)',   value: precioScale,   set: setPrecioScale,   clave: 'precio_scale'   },
            ].map(({ label, value, set, clave }) => (
              <div key={clave} className="campo-grupo">
                <Label className="campo-label">{label}</Label>
                {cargando
                  ? <Skeleton className="h-9 bg-white/5 rounded-lg" />
                  : <Input value={value} onChange={e => set(e.target.value)} className="input-dark" type="number" min="0" />}
              </div>
            ))}
          </div>
          <Button
            className="btn-gold"
            size="sm"
            style={{ marginTop: 16 }}
            disabled={guardando === 'planes' || cargando}
            onClick={() => guardarConfig({
              precio_starter: precioStarter,
              precio_pro: precioPro,
              precio_scale: precioScale,
            }, 'planes')}
          >
            {guardando === 'planes' ? 'Guardando…' : 'Guardar precios'}
          </Button>
        </SeccionCard>

        {/* ── Notificaciones ────────────────────────────────────── */}
        <SeccionCard titulo="Notificaciones" icono={Bell}>
          <div className="campo-grupo">
            <Label className="campo-label">Email para alertas de nuevas barberías</Label>
            {cargando
              ? <Skeleton className="h-9 bg-white/5 rounded-lg" />
              : <Input
                  value={emailAlertas}
                  onChange={e => setEmailAlertas(e.target.value)}
                  className="input-dark"
                  type="email"
                  placeholder="admin@tudominio.com"
                />}
            <p className="campo-nota">Recibirás un correo cuando se dé de alta una nueva barbería.</p>
          </div>
          <Button
            className="btn-gold"
            size="sm"
            style={{ marginTop: 12 }}
            disabled={guardando === 'noti' || cargando}
            onClick={() => guardarConfig({ email_alertas: emailAlertas }, 'noti')}
          >
            {guardando === 'noti' ? 'Guardando…' : 'Guardar email'}
          </Button>
        </SeccionCard>

        {/* ── Integraciones ─────────────────────────────────────── */}
        <SeccionCard titulo="Integraciones" icono={Plug}>
          {cargando ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-14 bg-white/5 rounded-lg" />
              ))}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <IntegracionRow
                nombre="Stripe"
                activa={datos?.integraciones.stripe ?? false}
                descripcion="Pagos y suscripciones recurrentes"
              />
              <IntegracionRow
                nombre="Twilio"
                activa={datos?.integraciones.twilio ?? false}
                descripcion="WhatsApp Business API para el chatbot"
              />
              <IntegracionRow
                nombre="OpenRouter"
                activa={datos?.integraciones.openrouter ?? false}
                descripcion="IA para el agente de agendamiento"
              />
              <IntegracionRow
                nombre="Anthropic"
                activa={datos?.integraciones.anthropic ?? false}
                descripcion="Claude — cliente directo (opcional)"
              />
            </div>
          )}
        </SeccionCard>

      </div>

      <style>{`
        .dash-title { font-family:var(--font-fraunces,serif); font-size:26px; font-weight:600; color:#fdfcf9; margin:0 0 4px; }
        .dash-subtitle { font-size:13px; color:rgba(253,252,249,0.4); margin:0; }

        /* Layout */
        .config-grid { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
        @media(max-width:900px) { .config-grid { grid-template-columns:1fr; } }

        /* Card */
        .seccion-card { background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.07); border-radius:16px; padding:22px; }
        .seccion-header { display:flex; align-items:center; gap:10px; margin-bottom:18px; padding-bottom:14px; border-bottom:1px solid rgba(255,255,255,0.06); }
        .seccion-icon { width:28px; height:28px; border-radius:8px; background:rgba(219,183,101,0.12); color:#dbb765; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
        .seccion-titulo { font-family:var(--font-fraunces,serif); font-size:15px; font-weight:600; color:#fdfcf9; margin:0; }

        /* Campos */
        .campo-readonly { display:flex; flex-direction:column; gap:5px; background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.06); border-radius:10px; padding:12px 14px; }
        .campo-grupo { display:flex; flex-direction:column; gap:6px; }
        .campo-label { font-size:11.5px; color:rgba(253,252,249,0.45); font-weight:600; text-transform:uppercase; letter-spacing:0.05em; }
        .campo-valor { font-size:14px; color:#fdfcf9; font-weight:500; margin:0; }
        .campo-nota { font-size:11.5px; color:rgba(253,252,249,0.3); margin:4px 0 0; }

        /* Planes */
        .planes-grid { display:grid; grid-template-columns:1fr 1fr 1fr; gap:10px; }
        @media(max-width:600px) { .planes-grid { grid-template-columns:1fr; } }

        /* Inputs */
        .input-dark { background:rgba(255,255,255,0.04) !important; border:1px solid rgba(255,255,255,0.1) !important; color:#fdfcf9 !important; border-radius:8px; font-size:13px; }
        .input-dark::placeholder { color:rgba(253,252,249,0.25) !important; }
        .input-dark:focus { border-color:rgba(219,183,101,0.4) !important; outline:none !important; box-shadow:0 0 0 2px rgba(219,183,101,0.1) !important; }

        /* Botón */
        .btn-gold { background:linear-gradient(135deg,#dbb765,#f2d999); color:#060609 !important; font-weight:600; font-size:12.5px; border:none; border-radius:8px; }
        .btn-gold:hover { opacity:0.9; }
        .btn-gold:disabled { opacity:0.5; cursor:not-allowed; }

        /* Integraciones */
        .integracion-row { display:flex; align-items:center; gap:14px; padding:11px 14px; background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.06); border-radius:10px; }
        .integracion-nombre { font-size:13.5px; font-weight:600; color:#fdfcf9; margin:0 0 2px; }
        .integracion-desc { font-size:11.5px; color:rgba(253,252,249,0.35); margin:0; }
        .integracion-badge { display:inline-flex; align-items:center; gap:5px; font-size:11.5px; font-weight:600; padding:4px 10px; border-radius:20px; flex-shrink:0; }
        .integracion-badge--ok { background:rgba(52,211,153,0.12); color:#34d399; border:1px solid rgba(52,211,153,0.25); }
        .integracion-badge--ko { background:rgba(248,113,113,0.1); color:#f87171; border:1px solid rgba(248,113,113,0.2); }

        /* Aviso tabla */
        .aviso-tabla { background:rgba(251,191,36,0.06); border:1px solid rgba(251,191,36,0.2); border-radius:10px; padding:14px; margin-bottom:16px; font-size:13px; color:#fbbf24; }
        .sql-snippet { background:rgba(0,0,0,0.4); border:1px solid rgba(255,255,255,0.08); border-radius:8px; padding:12px; font-size:11.5px; color:rgba(253,252,249,0.7); overflow-x:auto; white-space:pre; margin:0; font-family:monospace; }

        /* Toast */
        .toast-msg { margin-bottom:16px; padding:12px 16px; border-radius:10px; font-size:13px; font-weight:500; }
        .toast-msg--ok    { background:rgba(52,211,153,0.1); border:1px solid rgba(52,211,153,0.25); color:#34d399; }
        .toast-msg--error { background:rgba(248,113,113,0.1); border:1px solid rgba(248,113,113,0.2); color:#f87171; }
      `}</style>
    </div>
  )
}
