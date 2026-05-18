'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Skeleton } from '@/components/ui/skeleton'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Users, ChevronLeft, ChevronRight, X, Search, Calendar } from 'lucide-react'

// ─────────────────────────────────────────────────────────────────────────────
// TIPOS
// ─────────────────────────────────────────────────────────────────────────────

type ClienteDashboard = {
  id:                  string
  nombre:              string | null
  telefono:            string
  consentimiento_gdpr: boolean
  consentimiento_en:   string | null
  creado_en:           string
  barberia_id:         string
  barberia:            { id: string; nombre: string } | null
  total_citas:         number
  ultima_cita:         string | null
}

type RespuestaClientes = {
  clientes: ClienteDashboard[]
  total:    number
}

type CitaHistorial = {
  id:        string
  inicia_en: string
  estado:    string
  servicio:  { nombre: string } | null
  barbero:   { nombre: string } | null
}

// ─────────────────────────────────────────────────────────────────────────────
// HOOKS
// ─────────────────────────────────────────────────────────────────────────────

function useClientes(params: { busqueda: string; barberiaId: string; pagina: number }) {
  const { busqueda, barberiaId, pagina } = params
  const qs = new URLSearchParams()
  if (busqueda)   qs.set('q', busqueda)
  if (barberiaId) qs.set('barberia_id', barberiaId)
  qs.set('pagina', String(pagina))
  qs.set('limite', '20')

  return useQuery<RespuestaClientes>({
    queryKey: ['clientes', busqueda, barberiaId, pagina],
    queryFn:  () => fetch(`/api/dashboard/clientes?${qs}`).then(r => r.json()),
  })
}

function useBarberias() {
  return useQuery<{ id: string; nombre: string }[]>({
    queryKey: ['barberias-simple'],
    queryFn:  () => fetch('/api/dashboard/barberias').then(r => r.json()),
    staleTime: 5 * 60 * 1000,
  })
}

function useCitasCliente(clienteId: string | null) {
  return useQuery<CitaHistorial[]>({
    queryKey: ['citas-cliente', clienteId],
    queryFn:  () =>
      fetch(`/api/dashboard/citas?cliente_id=${clienteId}&limite=50`)
        .then(r => r.json())
        .then(d => d.citas ?? []),
    enabled: !!clienteId,
  })
}

// ─────────────────────────────────────────────────────────────────────────────
// UTILIDADES
// ─────────────────────────────────────────────────────────────────────────────

const ESTADO_COLOR: Record<string, string> = {
  confirmada:    '#34d399',
  pendiente:     '#fbbf24',
  cancelada:     '#f87171',
  completada:    '#60a5fa',
  no_presentado: '#94a3b8',
}

function formatearFechaCorta(iso: string): string {
  return new Date(iso).toLocaleDateString('es-ES', {
    day: '2-digit', month: 'short', year: 'numeric',
    timeZone: 'Europe/Madrid',
  })
}

function formatearFechaHora(iso: string): string {
  return new Date(iso).toLocaleDateString('es-ES', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
    timeZone: 'Europe/Madrid',
  })
}

// ─────────────────────────────────────────────────────────────────────────────
// DIÁLOGO HISTORIAL
// ─────────────────────────────────────────────────────────────────────────────

function DialogHistorial({
  cliente,
  onClose,
}: {
  cliente: ClienteDashboard | null
  onClose: () => void
}) {
  const { data: citas, isLoading } = useCitasCliente(cliente?.id ?? null)

  return (
    <Dialog open={!!cliente} onOpenChange={() => onClose()}>
      <DialogContent className="dialog-dark" style={{ maxWidth: 560 }}>
        <DialogHeader>
          <DialogTitle className="dialog-title">
            Historial — {cliente?.nombre ?? cliente?.telefono}
          </DialogTitle>
        </DialogHeader>

        <div style={{ marginBottom: 4 }}>
          <span className="historial-meta">
            {cliente?.telefono} · {cliente?.barberia?.nombre}
          </span>
        </div>

        <div className="historial-lista">
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full bg-white/5 mb-2" />
              ))
            : !citas || citas.length === 0
            ? <p className="historial-vacio">Sin citas registradas.</p>
            : citas.map(c => (
                <div key={c.id} className="historial-item">
                  <div style={{ flex: 1 }}>
                    <span className="historial-servicio">{c.servicio?.nombre ?? '—'}</span>
                    <span className="historial-fecha">{formatearFechaHora(c.inicia_en)}</span>
                  </div>
                  <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                    {c.barbero?.nombre && (
                      <span className="historial-barbero">{c.barbero.nombre}</span>
                    )}
                    <span
                      className="historial-estado"
                      style={{ color: ESTADO_COLOR[c.estado] ?? '#94a3b8' }}
                    >
                      {c.estado}
                    </span>
                  </div>
                </div>
              ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// PÁGINA PRINCIPAL
// ─────────────────────────────────────────────────────────────────────────────

export default function ClientesPage() {
  const [busqueda,    setBusqueda]    = useState('')
  const [busqInput,   setBusqInput]   = useState('')
  const [barberiaId,  setBarberiaId]  = useState('')
  const [pagina,      setPagina]      = useState(1)
  const [clienteVer,  setClienteVer]  = useState<ClienteDashboard | null>(null)

  const { data, isLoading }  = useClientes({ busqueda, barberiaId, pagina })
  const { data: barberias }   = useBarberias()

  const limite   = 20
  const total    = data?.total ?? 0
  const clientes = data?.clientes ?? []
  const totalPag = Math.ceil(total / limite)

  function buscar() {
    setBusqueda(busqInput)
    setPagina(1)
  }

  function limpiar() {
    setBusqueda('')
    setBusqInput('')
    setBarberiaId('')
    setPagina(1)
  }

  return (
    <div>
      {/* Cabecera */}
      <div className="dash-header">
        <div>
          <h1 className="dash-title">Clientes</h1>
          <p className="dash-subtitle">
            {total > 0 ? `${total.toLocaleString('es-ES')} clientes registrados` : 'Sin resultados'}
          </p>
        </div>
      </div>

      {/* Filtros */}
      <div className="filtros-bar">
        <div className="busqueda-wrapper">
          <Search size={14} className="busqueda-icono" />
          <input
            className="busqueda-input"
            placeholder="Buscar por nombre o teléfono…"
            value={busqInput}
            onChange={e => setBusqInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && buscar()}
          />
          {busqInput && (
            <button className="busqueda-clear" onClick={() => { setBusqInput(''); setBusqueda(''); setPagina(1) }}>
              <X size={13} />
            </button>
          )}
        </div>
        <button className="btn-buscar" onClick={buscar}>Buscar</button>

        <Select value={barberiaId || '_todos'} onValueChange={v => { setBarberiaId(v === '_todos' ? '' : v); setPagina(1) }}>
          <SelectTrigger className="filtro-select">
            <SelectValue placeholder="Todas las barberías" />
          </SelectTrigger>
          <SelectContent className="select-dark">
            <SelectItem value="_todos">Todas las barberías</SelectItem>
            {(barberias ?? []).map(b => (
              <SelectItem key={b.id} value={b.id}>{b.nombre}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {(busqueda || barberiaId) && (
          <button className="btn-limpiar" onClick={limpiar}>
            <X size={13} /> Limpiar
          </button>
        )}
      </div>

      {/* Tabla */}
      <div className="table-wrapper">
        <table className="dash-table">
          <thead>
            <tr>
              <th>Cliente</th>
              <th>Teléfono</th>
              <th>Barbería</th>
              <th>Total citas</th>
              <th>Última cita</th>
              <th>RGPD</th>
              <th>Alta</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {isLoading
              ? Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 8 }).map((__, j) => (
                      <td key={j}><Skeleton className="h-4 w-full bg-white/5" /></td>
                    ))}
                  </tr>
                ))
              : clientes.length === 0
              ? (
                  <tr>
                    <td colSpan={8} className="empty-cell">
                      <Users size={24} className="empty-icon" />
                      <span>No hay clientes con los filtros aplicados</span>
                    </td>
                  </tr>
                )
              : clientes.map(c => (
                  <tr key={c.id}>
                    <td className="cell-primary">{c.nombre ?? <span className="cell-sub">Sin nombre</span>}</td>
                    <td className="cell-mono">{c.telefono}</td>
                    <td>{c.barberia?.nombre ?? '—'}</td>
                    <td>
                      <span className="citas-count">{c.total_citas}</span>
                    </td>
                    <td className="cell-date">
                      {c.ultima_cita ? formatearFechaCorta(c.ultima_cita) : <span className="cell-sub">—</span>}
                    </td>
                    <td>
                      <span
                        className="rgpd-badge"
                        style={{
                          color:      c.consentimiento_gdpr ? '#34d399' : '#f87171',
                          background: c.consentimiento_gdpr ? 'rgba(52,211,153,0.1)' : 'rgba(248,113,113,0.1)',
                        }}
                      >
                        {c.consentimiento_gdpr ? 'Aceptado' : 'Pendiente'}
                      </span>
                    </td>
                    <td className="cell-date">{formatearFechaCorta(c.creado_en)}</td>
                    <td>
                      <button
                        className="btn-ver-historial"
                        onClick={() => setClienteVer(c)}
                        title="Ver historial de citas"
                      >
                        <Calendar size={13} /> Historial
                      </button>
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>

      {/* Paginación */}
      {totalPag > 1 && (
        <div className="paginacion">
          <span className="pag-info">
            Página {pagina} de {totalPag} · {total} clientes
          </span>
          <div className="pag-botones">
            <button className="pag-btn" disabled={pagina <= 1} onClick={() => setPagina(p => p - 1)}>
              <ChevronLeft size={15} /> Anterior
            </button>
            <button className="pag-btn" disabled={pagina >= totalPag} onClick={() => setPagina(p => p + 1)}>
              Siguiente <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}

      {/* Diálogo historial */}
      <DialogHistorial cliente={clienteVer} onClose={() => setClienteVer(null)} />

      <style>{`
        .dash-header { display:flex; align-items:flex-start; justify-content:space-between; margin-bottom:24px; }
        .dash-title  { font-family:var(--font-fraunces,serif); font-size:26px; font-weight:600; color:#fdfcf9; margin:0 0 4px; }
        .dash-subtitle { font-size:13px; color:rgba(253,252,249,0.4); margin:0; }

        /* Filtros */
        .filtros-bar { display:flex; align-items:center; gap:10px; margin-bottom:20px; flex-wrap:wrap; }
        .busqueda-wrapper { display:flex; align-items:center; position:relative; }
        .busqueda-icono { position:absolute; left:10px; color:rgba(253,252,249,0.3); pointer-events:none; }
        .busqueda-input { height:36px; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.1); color:#fdfcf9; font-size:13px; border-radius:8px; padding:0 32px 0 32px; outline:none; min-width:240px; }
        .busqueda-input::placeholder { color:rgba(253,252,249,0.25); }
        .busqueda-input:focus { border-color:rgba(219,183,101,0.4); }
        .busqueda-clear { position:absolute; right:8px; background:none; border:none; cursor:pointer; color:rgba(253,252,249,0.3); padding:2px; display:flex; align-items:center; }
        .busqueda-clear:hover { color:rgba(253,252,249,0.7); }
        .btn-buscar { height:36px; padding:0 14px; background:rgba(219,183,101,0.12); border:1px solid rgba(219,183,101,0.2); color:#dbb765; border-radius:8px; font-size:12.5px; font-weight:500; cursor:pointer; transition:background 0.15s; }
        .btn-buscar:hover { background:rgba(219,183,101,0.2); }
        .filtro-select { height:36px; background:rgba(255,255,255,0.04) !important; border:1px solid rgba(255,255,255,0.1) !important; color:#fdfcf9 !important; font-size:13px; border-radius:8px; min-width:180px; }
        .btn-limpiar { display:inline-flex; align-items:center; gap:5px; height:36px; padding:0 12px; background:rgba(248,113,113,0.1); color:#f87171; border:1px solid rgba(248,113,113,0.2); border-radius:8px; font-size:12.5px; cursor:pointer; }
        .btn-limpiar:hover { background:rgba(248,113,113,0.18); }
        .select-dark { background:#0d0d14 !important; border:1px solid rgba(255,255,255,0.1) !important; color:#fdfcf9 !important; }

        /* Tabla */
        .table-wrapper { background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.07); border-radius:14px; overflow:hidden; }
        .dash-table { width:100%; border-collapse:collapse; font-size:13px; }
        .dash-table thead tr { border-bottom:1px solid rgba(255,255,255,0.07); }
        .dash-table th { padding:11px 14px; text-align:left; font-size:11px; font-weight:600; color:rgba(253,252,249,0.35); text-transform:uppercase; letter-spacing:0.07em; white-space:nowrap; }
        .dash-table td { padding:10px 14px; color:rgba(253,252,249,0.75); border-bottom:1px solid rgba(255,255,255,0.04); vertical-align:middle; }
        .dash-table tbody tr:last-child td { border-bottom:none; }
        .dash-table tbody tr:hover td { background:rgba(255,255,255,0.02); }

        .cell-primary { font-weight:500; color:#fdfcf9; }
        .cell-sub  { font-size:11.5px; color:rgba(253,252,249,0.4); }
        .cell-mono { font-family:monospace; font-size:12.5px; }
        .cell-date { font-size:12px; color:rgba(253,252,249,0.5); white-space:nowrap; }
        .citas-count { display:inline-flex; align-items:center; justify-content:center; min-width:24px; height:22px; padding:0 6px; background:rgba(219,183,101,0.1); color:#dbb765; border-radius:6px; font-size:12px; font-weight:600; }
        .rgpd-badge { display:inline-flex; align-items:center; padding:3px 8px; border-radius:6px; font-size:11.5px; font-weight:600; }

        .btn-ver-historial { display:inline-flex; align-items:center; gap:5px; height:28px; padding:0 10px; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.1); color:rgba(253,252,249,0.6); border-radius:6px; font-size:12px; cursor:pointer; transition:all 0.15s; white-space:nowrap; }
        .btn-ver-historial:hover { background:rgba(219,183,101,0.08); color:#dbb765; border-color:rgba(219,183,101,0.2); }

        .empty-cell { text-align:center; padding:48px !important; color:rgba(253,252,249,0.3); }
        .empty-icon { margin:0 auto 10px; display:block; color:rgba(253,252,249,0.2); }

        /* Paginación */
        .paginacion { display:flex; align-items:center; justify-content:space-between; margin-top:16px; padding:0 4px; }
        .pag-info { font-size:12.5px; color:rgba(253,252,249,0.4); }
        .pag-botones { display:flex; gap:8px; }
        .pag-btn { display:inline-flex; align-items:center; gap:4px; height:32px; padding:0 12px; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.1); color:rgba(253,252,249,0.6); border-radius:7px; font-size:12.5px; cursor:pointer; }
        .pag-btn:hover:not(:disabled) { background:rgba(219,183,101,0.08); color:#dbb765; border-color:rgba(219,183,101,0.2); }
        .pag-btn:disabled { opacity:0.35; cursor:not-allowed; }

        /* Diálogo historial */
        .dialog-dark { background:#0d0d14 !important; border:1px solid rgba(255,255,255,0.1) !important; color:#fdfcf9 !important; }
        .dialog-title { color:#fdfcf9; font-family:var(--font-fraunces,serif); font-size:18px; }
        .historial-meta { font-size:12px; color:rgba(253,252,249,0.4); }
        .historial-lista { display:flex; flex-direction:column; gap:6px; max-height:360px; overflow-y:auto; margin-top:12px; }
        .historial-item { display:flex; align-items:center; justify-content:space-between; gap:12px; background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.07); border-radius:9px; padding:10px 14px; }
        .historial-servicio { display:block; font-size:13px; font-weight:500; color:#fdfcf9; margin-bottom:3px; }
        .historial-fecha { font-size:11.5px; color:rgba(253,252,249,0.4); }
        .historial-barbero { font-size:11.5px; color:rgba(253,252,249,0.4); }
        .historial-estado { font-size:11.5px; font-weight:600; text-transform:capitalize; }
        .historial-vacio { font-size:13px; color:rgba(253,252,249,0.3); text-align:center; padding:24px; }
      `}</style>
    </div>
  )
}
