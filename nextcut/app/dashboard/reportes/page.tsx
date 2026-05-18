'use client'

import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { Skeleton } from '@/components/ui/skeleton'
import { TrendingUp, Calendar, Store, CreditCard } from 'lucide-react'

type DatoMes      = { mes: string; total: number }
type TopCita      = { nombre: string; total: number }
type TopIngreso   = { nombre: string; ingresos: number }

type Reportes = {
  barberias_por_mes: DatoMes[]
  citas_por_mes:     DatoMes[]
  top_citas:         TopCita[]
  top_ingresos:      TopIngreso[]
}

// Tooltip personalizado con estilo oscuro
function TooltipOscuro({ active, payload, label }: {
  active?: boolean; payload?: { value: number }[]; label?: string
}) {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: '#0d0d14', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '8px 12px' }}>
      <p style={{ margin: 0, fontSize: 11, color: 'rgba(253,252,249,0.5)', textTransform: 'capitalize' }}>{label}</p>
      <p style={{ margin: '4px 0 0', fontSize: 16, fontWeight: 700, color: '#dbb765', fontFamily: 'var(--font-fraunces,serif)' }}>
        {payload[0].value}
      </p>
    </div>
  )
}

// Gráfica de barras reutilizable
function GraficaBarras({ datos, titulo, icono: Icono, color }: {
  datos: DatoMes[]; titulo: string; icono: React.ElementType; color: string
}) {
  return (
    <div className="chart-card">
      <div className="chart-header">
        <div className="chart-icon" style={{ background: `${color}18` }}>
          <Icono size={15} style={{ color }} />
        </div>
        <h3 className="chart-title">{titulo}</h3>
        <span className="chart-sub">últimos 6 meses</span>
      </div>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={datos} barCategoryGap="35%">
          <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.05)" />
          <XAxis
            dataKey="mes"
            tick={{ fill: 'rgba(253,252,249,0.35)', fontSize: 11 }}
            axisLine={false} tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fill: 'rgba(253,252,249,0.3)', fontSize: 11 }}
            axisLine={false} tickLine={false} width={28}
          />
          <Tooltip content={<TooltipOscuro />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
          <Bar dataKey="total" fill={color} radius={[4, 4, 0, 0]} maxBarSize={40} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export default function ReportesPage() {
  const [datos, setDatos]       = useState<Reportes | null>(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    fetch('/api/dashboard/reportes')
      .then(r => r.ok ? r.json() : null)
      .then(d => { setDatos(d); setCargando(false) })
  }, [])

  const mes = new Date().toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })

  return (
    <div>
      {/* Cabecera */}
      <div style={{ marginBottom: 28 }}>
        <h1 className="dash-title">Reportes</h1>
        <p className="dash-subtitle">Métricas del negocio · {mes}</p>
      </div>

      {/* Gráficas */}
      <div className="charts-grid">
        {cargando ? (
          <>
            <Skeleton className="h-60 bg-white/5 rounded-2xl" />
            <Skeleton className="h-60 bg-white/5 rounded-2xl" />
          </>
        ) : datos ? (
          <>
            <GraficaBarras
              datos={datos.barberias_por_mes}
              titulo="Barberías dadas de alta"
              icono={Store}
              color="#dbb765"
            />
            <GraficaBarras
              datos={datos.citas_por_mes}
              titulo="Citas totales"
              icono={Calendar}
              color="#60a5fa"
            />
          </>
        ) : (
          <p className="empty-msg">Error cargando datos.</p>
        )}
      </div>

      {/* Tablas de top */}
      <div className="tops-grid">
        {/* Top por citas */}
        <div className="top-card">
          <div className="top-header">
            <div className="chart-icon" style={{ background: 'rgba(96,165,250,0.12)' }}>
              <Calendar size={14} style={{ color: '#60a5fa' }} />
            </div>
            <div>
              <h3 className="top-title">Más citas este mes</h3>
              <p className="top-sub">barberías por volumen de citas</p>
            </div>
          </div>
          <div className="top-list">
            {cargando
              ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-10 bg-white/5 rounded-lg mb-2" />)
              : datos?.top_citas.length
              ? datos.top_citas.map((b, i) => (
                  <div key={b.nombre} className="top-row">
                    <span className="top-rank">#{i + 1}</span>
                    <span className="top-nombre">{b.nombre}</span>
                    <span className="top-valor" style={{ color: '#60a5fa' }}>{b.total} citas</span>
                  </div>
                ))
              : <p className="empty-msg">Sin datos este mes.</p>}
          </div>
        </div>

        {/* Top por ingresos */}
        <div className="top-card">
          <div className="top-header">
            <div className="chart-icon" style={{ background: 'rgba(52,211,153,0.12)' }}>
              <TrendingUp size={14} style={{ color: '#34d399' }} />
            </div>
            <div>
              <h3 className="top-title">Más ingresos del mes</h3>
              <p className="top-sub">basado en suscripciones activas</p>
            </div>
          </div>
          <div className="top-list">
            {cargando
              ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-10 bg-white/5 rounded-lg mb-2" />)
              : datos?.top_ingresos.length
              ? datos.top_ingresos.map((b, i) => (
                  <div key={b.nombre} className="top-row">
                    <span className="top-rank">#{i + 1}</span>
                    <span className="top-nombre">{b.nombre}</span>
                    <span className="top-valor" style={{ color: '#34d399' }}>{b.ingresos} €</span>
                  </div>
                ))
              : <p className="empty-msg">Sin suscripciones activas.</p>}
          </div>
        </div>
      </div>

      <style>{`
        .dash-title { font-family:var(--font-fraunces,serif); font-size:26px; font-weight:600; color:#fdfcf9; margin:0 0 4px; }
        .dash-subtitle { font-size:13px; color:rgba(253,252,249,0.4); margin:0; text-transform:capitalize; }

        /* Gráficas */
        .charts-grid { display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:16px; }
        @media(max-width:768px) { .charts-grid { grid-template-columns:1fr; } }
        .chart-card { background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.07); border-radius:16px; padding:20px 20px 12px; }
        .chart-header { display:flex; align-items:center; gap:10px; margin-bottom:16px; }
        .chart-icon { width:28px; height:28px; border-radius:8px; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
        .chart-title { font-family:var(--font-fraunces,serif); font-size:14px; font-weight:600; color:#fdfcf9; margin:0; flex:1; }
        .chart-sub { font-size:11px; color:rgba(253,252,249,0.3); white-space:nowrap; }

        /* Tops */
        .tops-grid { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
        @media(max-width:768px) { .tops-grid { grid-template-columns:1fr; } }
        .top-card { background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.07); border-radius:16px; padding:20px; }
        .top-header { display:flex; align-items:flex-start; gap:10px; margin-bottom:16px; }
        .top-title { font-family:var(--font-fraunces,serif); font-size:14px; font-weight:600; color:#fdfcf9; margin:0 0 2px; }
        .top-sub { font-size:11px; color:rgba(253,252,249,0.3); margin:0; }
        .top-list { display:flex; flex-direction:column; gap:6px; }
        .top-row { display:flex; align-items:center; gap:10px; background:rgba(255,255,255,0.02); border-radius:8px; padding:9px 12px; }
        .top-rank { font-size:11px; font-weight:700; color:rgba(253,252,249,0.25); width:22px; flex-shrink:0; }
        .top-nombre { flex:1; font-size:13px; color:#fdfcf9; font-weight:500; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .top-valor { font-size:13px; font-weight:700; font-family:var(--font-fraunces,serif); flex-shrink:0; }
        .empty-msg { font-size:13px; color:rgba(253,252,249,0.3); margin:8px 0; }
      `}</style>
    </div>
  )
}
