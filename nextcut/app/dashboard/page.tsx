import { unstable_cache } from 'next/cache'
import { createAdminClient } from '@/lib/supabase/admin'
import { Store, TrendingUp, CalendarCheck, FlaskConical, AlertTriangle, Clock, ArrowRight } from 'lucide-react'
import Link from 'next/link'

// Obtiene todas las métricas y datos del resumen en paralelo.
// Cacheado 60 segundos para evitar consultas repetidas en cada navegación.
const obtenerDatosDashboard = unstable_cache(
  async function _obtenerDatosDashboard() {
  const supabase = createAdminClient()

  const ahora       = new Date()
  const inicioMes   = new Date(ahora.getFullYear(), ahora.getMonth(), 1).toISOString()
  const finMes      = new Date(ahora.getFullYear(), ahora.getMonth() + 1, 0, 23, 59, 59).toISOString()
  const en7Dias     = new Date(ahora.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString()

  const [
    { count: totalActivas },
    { count: enTrial },
    { data: suscripcionesMes },
    { count: citasMes },
    { data: ultimasCitas },
    { data: suscVencen },
    { data: todasBarberias },
    { data: barberosPorBarberia },
    { data: serviciosPorBarberia },
  ] = await Promise.all([
    supabase.from('barberias').select('*', { count: 'exact', head: true }).eq('esta_activo', true),
    supabase.from('barberias').select('*', { count: 'exact', head: true }).eq('estado_suscripcion', 'trial'),
    supabase.from('suscripciones').select('plan').eq('estado', 'activa'),
    supabase.from('citas').select('*', { count: 'exact', head: true })
      .gte('inicia_en', inicioMes).lte('inicia_en', finMes),
    // Últimas 5 citas recientes
    supabase.from('citas').select(`
      id, inicia_en, estado,
      barberia:barberias(nombre),
      cliente:clientes(nombre, telefono),
      servicio:servicios(nombre)
    `).order('inicia_en', { ascending: false }).limit(5),
    // Barberías con suscripción próxima a vencer (< 7 días)
    supabase.from('suscripciones').select(`
      plan, periodo_actual_fin,
      barberia:barberias(id, nombre)
    `)
      .eq('estado', 'activa')
      .lte('periodo_actual_fin', en7Dias)
      .gte('periodo_actual_fin', ahora.toISOString())
      .order('periodo_actual_fin', { ascending: true }),
    // Todas las barberías activas para detectar alertas
    supabase.from('barberias').select('id, nombre').eq('esta_activo', true),
    // Barberos por barbería
    supabase.from('barberos').select('barberia_id'),
    // Servicios por barbería
    supabase.from('servicios').select('barberia_id'),
  ])

  // Calcular ingresos estimados según plan
  const PRECIOS: Record<string, number> = { starter: 49, pro: 99, scale: 199 }
  const ingresosMes = (suscripcionesMes ?? []).reduce(
    (acc, s) => acc + (PRECIOS[s.plan] ?? 0), 0,
  )

  // Detectar barberías sin barberos o sin servicios
  const setConBarberos  = new Set((barberosPorBarberia ?? []).map(b => b.barberia_id))
  const setConServicios = new Set((serviciosPorBarberia ?? []).map(s => s.barberia_id))

  const alertas: { nombre: string; tipo: 'sin_barberos' | 'sin_servicios' }[] = []
  for (const b of (todasBarberias ?? [])) {
    if (!setConBarberos.has(b.id))  alertas.push({ nombre: b.nombre, tipo: 'sin_barberos' })
    if (!setConServicios.has(b.id)) alertas.push({ nombre: b.nombre, tipo: 'sin_servicios' })
  }

  return {
    totalActivas:  totalActivas  ?? 0,
    enTrial:       enTrial       ?? 0,
    ingresosMes,
    citasMes:      citasMes      ?? 0,
    ultimasCitas:  ultimasCitas  ?? [],
    suscVencen:    suscVencen    ?? [],
    alertas,
  }
  },
  ['dashboard-metricas'],
  { revalidate: 60 }, // revalida cada 60 segundos
)

// Mapa de colores por estado de cita
const ESTADO_CITA_COLOR: Record<string, string> = {
  confirmada: '#34d399', pendiente: '#fbbf24', cancelada: '#f87171',
  completada: '#60a5fa', no_presentado: '#94a3b8',
}

export default async function DashboardPage() {
  const datos = await obtenerDatosDashboard()

  const tarjetas = [
    { titulo: 'Barberías activas',  valor: datos.totalActivas, icono: Store,          formato: 'numero',  variante: 'primary' },
    { titulo: 'En período trial',   valor: datos.enTrial,      icono: FlaskConical,   formato: 'numero',  variante: 'warning' },
    { titulo: 'Ingresos del mes',   valor: datos.ingresosMes,  icono: TrendingUp,     formato: 'moneda',  variante: 'success' },
    { titulo: 'Citas este mes',     valor: datos.citasMes,     icono: CalendarCheck,  formato: 'numero',  variante: 'neutral' },
  ]

  const mes = new Date().toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })

  return (
    <div>
      {/* Cabecera */}
      <div className="dash-header">
        <div>
          <h1 className="dash-title">Panel de operador</h1>
          <p className="dash-subtitle">Resumen general · {mes}</p>
        </div>
        <Link href="/dashboard/barberias" className="btn-nueva">
          <Store size={14} />
          Nueva barbería
        </Link>
      </div>

      {/* Métricas */}
      <div className="metrics-grid">
        {tarjetas.map(({ titulo, valor, icono: Icono, formato, variante }) => (
          <div key={titulo} className={`metric-card metric-card--${variante}`}>
            <div className="metric-card-top">
              <span className="metric-label">{titulo}</span>
              <div className={`metric-icon metric-icon--${variante}`}>
                <Icono size={16} strokeWidth={1.8} />
              </div>
            </div>
            <p className="metric-value">
              {formato === 'moneda'
                ? `${valor.toLocaleString('es-ES')} €`
                : valor.toLocaleString('es-ES')}
            </p>
          </div>
        ))}
      </div>

      {/* Grid inferior: alertas + citas recientes + suscripciones próximas */}
      <div className="bottom-grid">

        {/* Alertas */}
        {(datos.alertas.length > 0 || datos.suscVencen.length > 0) && (
          <div className="panel">
            <div className="panel-header">
              <AlertTriangle size={14} style={{ color:'#fbbf24' }} />
              <h2 className="panel-title">Alertas</h2>
            </div>
            <div className="alertas-lista">
              {datos.suscVencen.map((s, i) => {
                const diasRestantes = Math.ceil(
                  (new Date(s.periodo_actual_fin).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
                )
                const barberiaData = s.barberia as { id?: string; nombre?: string } | null
                return (
                  <div key={i} className="alerta-item alerta-item--warning">
                    <Clock size={13} style={{ flexShrink:0, color:'#fbbf24' }} />
                    <span>
                      <strong>{barberiaData?.nombre ?? 'Barbería'}</strong> — suscripción vence en{' '}
                      <strong>{diasRestantes} {diasRestantes === 1 ? 'día' : 'días'}</strong> (plan {s.plan})
                    </span>
                  </div>
                )
              })}
              {datos.alertas.map((a, i) => (
                <div key={i} className="alerta-item alerta-item--danger">
                  <AlertTriangle size={13} style={{ flexShrink:0, color:'#f87171' }} />
                  <span>
                    <strong>{a.nombre}</strong> — {a.tipo === 'sin_barberos' ? 'sin barberos registrados' : 'sin servicios registrados'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Últimas citas */}
        <div className="panel panel--citas">
          <div className="panel-header">
            <CalendarCheck size={14} style={{ color:'#dbb765' }} />
            <h2 className="panel-title">Últimas citas</h2>
            <Link href="/dashboard/citas" className="panel-link">
              Ver todas <ArrowRight size={12} />
            </Link>
          </div>
          {datos.ultimasCitas.length === 0 ? (
            <p className="panel-vacio">No hay citas registradas aún.</p>
          ) : (
            <div className="citas-lista">
              {datos.ultimasCitas.map((cita: any) => (
                <div key={cita.id} className="cita-row">
                  <div
                    className="cita-estado-dot"
                    style={{ background: ESTADO_CITA_COLOR[cita.estado] ?? '#94a3b8' }}
                  />
                  <div className="cita-info">
                    <span className="cita-cliente">
                      {cita.cliente?.nombre ?? cita.cliente?.telefono ?? 'Cliente'}
                    </span>
                    <span className="cita-servicio">{cita.servicio?.nombre ?? '—'}</span>
                  </div>
                  <div className="cita-derecha">
                    <span className="cita-barberia">{cita.barberia?.nombre ?? '—'}</span>
                    <span className="cita-fecha">
                      {new Date(cita.inicia_en).toLocaleDateString('es-ES', {
                        day: '2-digit', month: 'short',
                        hour: '2-digit', minute: '2-digit',
                        timeZone: 'Europe/Madrid',
                      })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      <style>{`
        .dash-header { display:flex; align-items:flex-start; justify-content:space-between; margin-bottom:32px; align-items:center; }
        .dash-title { font-family:var(--font-fraunces,serif); font-size:26px; font-weight:600; color:#fdfcf9; line-height:1.2; margin:0 0 4px; }
        .dash-subtitle { font-size:13px; color:rgba(253,252,249,0.4); margin:0; text-transform:capitalize; }
        .btn-nueva { display:inline-flex; align-items:center; gap:7px; height:36px; padding:0 16px; background:linear-gradient(135deg,#dbb765,#f2d999); color:#060609; font-size:13px; font-weight:600; border-radius:9px; text-decoration:none; transition:opacity 0.15s; white-space:nowrap; }
        .btn-nueva:hover { opacity:0.9; }

        .metrics-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:16px; margin-bottom:28px; }

        .metric-card { background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.07); border-radius:14px; padding:20px 22px; transition:border-color 0.2s; }
        .metric-card:hover { border-color:rgba(219,183,101,0.2); }
        .metric-card-top { display:flex; align-items:center; justify-content:space-between; margin-bottom:14px; }
        .metric-label { font-size:12px; color:rgba(253,252,249,0.45); font-weight:500; text-transform:uppercase; letter-spacing:0.06em; }
        .metric-icon { width:30px; height:30px; border-radius:8px; display:flex; align-items:center; justify-content:center; }
        .metric-icon--primary { background:rgba(219,183,101,0.12); color:#dbb765; }
        .metric-icon--warning  { background:rgba(251,191,36,0.1);   color:#fbbf24; }
        .metric-icon--success  { background:rgba(52,211,153,0.1);   color:#34d399; }
        .metric-icon--neutral  { background:rgba(148,163,184,0.1);  color:#94a3b8; }
        .metric-value { font-family:var(--font-fraunces,serif); font-size:32px; font-weight:600; color:#fdfcf9; margin:0; line-height:1; }

        /* Grid inferior */
        .bottom-grid { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
        @media (max-width:900px) { .bottom-grid { grid-template-columns:1fr; } }

        /* Panel genérico */
        .panel { background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.07); border-radius:14px; padding:20px; }
        .panel--citas { grid-column:1 / -1; }
        .panel-header { display:flex; align-items:center; gap:8px; margin-bottom:16px; }
        .panel-title { font-family:var(--font-fraunces,serif); font-size:15px; font-weight:600; color:#fdfcf9; margin:0; flex:1; }
        .panel-link { display:inline-flex; align-items:center; gap:4px; font-size:12px; color:rgba(219,183,101,0.7); text-decoration:none; transition:color 0.15s; }
        .panel-link:hover { color:#dbb765; }
        .panel-vacio { font-size:13px; color:rgba(253,252,249,0.3); margin:0; text-align:center; padding:16px; }

        /* Alertas */
        .alertas-lista { display:flex; flex-direction:column; gap:8px; }
        .alerta-item { display:flex; align-items:flex-start; gap:10px; padding:10px 12px; border-radius:9px; font-size:12.5px; line-height:1.5; }
        .alerta-item--warning { background:rgba(251,191,36,0.07); border:1px solid rgba(251,191,36,0.15); color:rgba(253,252,249,0.7); }
        .alerta-item--danger  { background:rgba(248,113,113,0.07); border:1px solid rgba(248,113,113,0.15); color:rgba(253,252,249,0.7); }
        .alerta-item strong { color:#fdfcf9; }

        /* Lista citas recientes */
        .citas-lista { display:flex; flex-direction:column; gap:1px; }
        .cita-row { display:flex; align-items:center; gap:12px; padding:10px 4px; border-bottom:1px solid rgba(255,255,255,0.04); }
        .cita-row:last-child { border-bottom:none; }
        .cita-estado-dot { width:7px; height:7px; border-radius:50%; flex-shrink:0; }
        .cita-info { flex:1; min-width:0; }
        .cita-cliente { display:block; font-size:13px; font-weight:500; color:#fdfcf9; }
        .cita-servicio { font-size:11.5px; color:rgba(253,252,249,0.4); }
        .cita-derecha { text-align:right; flex-shrink:0; }
        .cita-barberia { display:block; font-size:12px; color:rgba(219,183,101,0.7); }
        .cita-fecha { font-size:11.5px; color:rgba(253,252,249,0.35); }
      `}</style>
    </div>
  )
}
