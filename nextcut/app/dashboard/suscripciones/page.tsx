'use client'

import { useEffect, useState } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import type { Suscripcion, BarberiaPlan } from '@/lib/types/database'

type SuscripcionConBarberia = Suscripcion & {
  barberia: { nombre: string } | null
}

const PRECIOS: Record<BarberiaPlan, number> = { starter: 49, pro: 99, scale: 199 }

const PLAN_BADGE: Record<string, { label: string; color: string }> = {
  starter: { label: 'Starter', color: '#60a5fa' },
  pro:     { label: 'Pro',     color: '#dbb765' },
  scale:   { label: 'Scale',   color: '#a78bfa' },
}

const ESTADO_BADGE: Record<string, { label: string; color: string }> = {
  activa:   { label: 'Activa',    color: '#34d399' },
  cancelada:{ label: 'Cancelada', color: '#f87171' },
  pausada:  { label: 'Pausada',   color: '#94a3b8' },
  vencida:  { label: 'Vencida',   color: '#fb923c' },
}

export default function SuscripcionesPage() {
  const [datos, setDatos]           = useState<SuscripcionConBarberia[]>([])
  const [enTrial, setEnTrial]       = useState(0)
  const [cargando, setCargando]     = useState(true)
  const [filtroPlan, setFiltroPlan] = useState('todos')
  const [filtroEstado, setFiltro]   = useState('todos')

  useEffect(() => {
    async function cargar() {
      setCargando(true)
      const [resSus, resTrial] = await Promise.all([
        fetch('/api/dashboard/suscripciones'),
        fetch('/api/dashboard/barberias?estado=trial'),
      ])
      if (resSus.ok)   setDatos(await resSus.json())
      if (resTrial.ok) setEnTrial((await resTrial.json()).length)
      setCargando(false)
    }
    cargar()
  }, [])

  const filtradas = datos.filter(s => {
    if (filtroPlan  !== 'todos' && s.plan   !== filtroPlan)  return false
    if (filtroEstado !== 'todos' && s.estado !== filtroEstado) return false
    return true
  })

  const activas    = datos.filter(s => s.estado === 'activa').length
  const canceladas = datos.filter(s => s.estado === 'cancelada').length
  const mrr        = datos
    .filter(s => s.estado === 'activa')
    .reduce((acc, s) => acc + (PRECIOS[s.plan] ?? 0), 0)

  const tarjetas = [
    { titulo: 'MRR total',  valor: `${mrr.toLocaleString('es-ES')} €`, variante: 'success' },
    { titulo: 'Activas',    valor: activas,                              variante: 'primary' },
    { titulo: 'En trial',   valor: enTrial,                             variante: 'warning' },
    { titulo: 'Canceladas', valor: canceladas,                          variante: 'danger'  },
  ]

  return (
    <div>
      {/* Cabecera */}
      <div style={{ marginBottom: 28 }}>
        <h1 className="dash-title">Suscripciones</h1>
        <p className="dash-subtitle">Facturación recurrente de todas las barberías</p>
      </div>

      {/* Tarjetas */}
      <div className="metrics-grid">
        {tarjetas.map(({ titulo, valor, variante }) => (
          <div key={titulo} className={`metric-card metric-card--${variante}`}>
            <span className="metric-label">{titulo}</span>
            <p className="metric-value">{valor}</p>
          </div>
        ))}
      </div>

      {/* Filtros */}
      <div className="filtros-row">
        <Select value={filtroPlan} onValueChange={setFiltroPlan}>
          <SelectTrigger className="filtro-select"><SelectValue placeholder="Plan" /></SelectTrigger>
          <SelectContent className="select-dark">
            <SelectItem value="todos">Todos los planes</SelectItem>
            <SelectItem value="starter">Starter</SelectItem>
            <SelectItem value="pro">Pro</SelectItem>
            <SelectItem value="scale">Scale</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filtroEstado} onValueChange={setFiltro}>
          <SelectTrigger className="filtro-select"><SelectValue placeholder="Estado" /></SelectTrigger>
          <SelectContent className="select-dark">
            <SelectItem value="todos">Todos los estados</SelectItem>
            <SelectItem value="activa">Activa</SelectItem>
            <SelectItem value="cancelada">Cancelada</SelectItem>
            <SelectItem value="pausada">Pausada</SelectItem>
            <SelectItem value="vencida">Vencida</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Tabla */}
      <div className="table-wrapper">
        <table className="dash-table">
          <thead>
            <tr>
              <th>Barbería</th>
              <th>Plan</th>
              <th>Estado</th>
              <th>Próximo cobro</th>
              <th>Importe</th>
              <th>Stripe ID</th>
            </tr>
          </thead>
          <tbody>
            {cargando
              ? Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 6 }).map((_, j) => (
                      <td key={j}><Skeleton className="h-4 w-full bg-white/5" /></td>
                    ))}
                  </tr>
                ))
              : filtradas.map(s => {
                  const plan   = PLAN_BADGE[s.plan]    ?? { label: s.plan,   color: '#94a3b8' }
                  const estado = ESTADO_BADGE[s.estado] ?? { label: s.estado, color: '#94a3b8' }
                  return (
                    <tr key={s.id}>
                      <td className="cell-nombre">{s.barberia?.nombre ?? '—'}</td>
                      <td>
                        <span className="plan-badge" style={{
                          color: plan.color,
                          borderColor: `${plan.color}35`,
                          background:  `${plan.color}12`,
                        }}>
                          {plan.label}
                        </span>
                      </td>
                      <td>
                        <span className="status-dot" style={{ background: estado.color }} />
                        <span style={{ color: estado.color, fontSize: 12, fontWeight: 500 }}>{estado.label}</span>
                      </td>
                      <td className="cell-date">
                        {new Date(s.periodo_actual_fin).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="cell-importe">{PRECIOS[s.plan] ?? '—'} €/mes</td>
                      <td className="cell-mono">
                        <span className="stripe-id" title={s.stripe_subscription_id}>
                          {s.stripe_subscription_id.slice(0, 18)}…
                        </span>
                      </td>
                    </tr>
                  )
                })}
          </tbody>
        </table>
        {!cargando && filtradas.length === 0 && (
          <div className="empty-state">No hay suscripciones con los filtros seleccionados.</div>
        )}
      </div>

      <style>{`
        .dash-title { font-family:var(--font-fraunces,serif); font-size:26px; font-weight:600; color:#fdfcf9; margin:0 0 4px; }
        .dash-subtitle { font-size:13px; color:rgba(253,252,249,0.4); margin:0; }

        .metrics-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(180px,1fr)); gap:14px; margin-bottom:28px; }
        .metric-card { background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.07); border-radius:14px; padding:18px 20px; }
        .metric-label { display:block; font-size:11px; color:rgba(253,252,249,0.4); font-weight:600; text-transform:uppercase; letter-spacing:0.07em; margin-bottom:10px; }
        .metric-value { font-family:var(--font-fraunces,serif); font-size:30px; font-weight:600; color:#fdfcf9; margin:0; line-height:1; }
        .metric-card--success { border-color:rgba(52,211,153,0.15); }
        .metric-card--primary { border-color:rgba(219,183,101,0.15); }
        .metric-card--warning { border-color:rgba(251,191,36,0.15); }
        .metric-card--danger  { border-color:rgba(248,113,113,0.15); }

        .filtros-row { display:flex; gap:10px; margin-bottom:20px; flex-wrap:wrap; }
        .filtro-select { width:180px; background:#0d0d14; border:1px solid rgba(255,255,255,0.1); border-radius:8px; color:#fdfcf9; font-size:13px; height:36px; }
        .select-dark { background:#0d0d14; border:1px solid rgba(255,255,255,0.1); color:#fdfcf9; }

        .table-wrapper { background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.07); border-radius:14px; overflow:hidden; }
        .dash-table { width:100%; border-collapse:collapse; font-size:13px; }
        .dash-table thead tr { border-bottom:1px solid rgba(255,255,255,0.07); }
        .dash-table th { padding:12px 16px; text-align:left; font-size:11px; font-weight:600; color:rgba(253,252,249,0.35); text-transform:uppercase; letter-spacing:0.07em; }
        .dash-table td { padding:13px 16px; color:rgba(253,252,249,0.75); border-bottom:1px solid rgba(255,255,255,0.04); }
        .dash-table tbody tr:last-child td { border-bottom:none; }
        .dash-table tbody tr:hover td { background:rgba(255,255,255,0.02); }

        .cell-nombre { color:#fdfcf9; font-weight:500; }
        .status-dot { display:inline-block; width:6px; height:6px; border-radius:50%; margin-right:7px; vertical-align:middle; }
        .plan-badge { font-size:11px; font-weight:600; padding:2px 8px; border-radius:20px; border:1px solid; letter-spacing:0.04em; }
        .cell-date { font-size:12px; color:rgba(253,252,249,0.5); }
        .cell-importe { font-weight:600; color:#dbb765; font-family:var(--font-fraunces,serif); }
        .cell-mono { font-family:monospace; font-size:11.5px; }
        .stripe-id { color:rgba(253,252,249,0.3); cursor:default; }
        .empty-state { padding:48px; text-align:center; color:rgba(253,252,249,0.3); font-size:13px; }
      `}</style>
    </div>
  )
}
