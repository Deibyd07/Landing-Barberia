'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { CalendarCheck, ChevronLeft, ChevronRight, X, CheckCircle2, AlertCircle, Clock } from 'lucide-react'
import type { CitaEstado } from '@/lib/types/database'

// ─────────────────────────────────────────────────────────────────────────────
// TIPOS
// ─────────────────────────────────────────────────────────────────────────────

type CitaDashboard = {
  id:          string
  inicia_en:   string
  estado:      CitaEstado
  estado_pago: string
  creado_en:   string
  barberia:    { id: string; nombre: string } | null
  cliente:     { id: string; nombre: string | null; telefono: string } | null
  barbero:     { id: string; nombre: string } | null
  servicio:    { id: string; nombre: string; duracion_min: number; precio: number } | null
}

type RespuestaCitas = { citas: CitaDashboard[]; total: number }

// ─────────────────────────────────────────────────────────────────────────────
// CONSTANTES DE ESTILO
// ─────────────────────────────────────────────────────────────────────────────

const ESTADO_BADGE: Record<CitaEstado, { label: string; color: string; bg: string }> = {
  confirmada:    { label: 'Confirmada',    color: '#34d399', bg: 'rgba(52,211,153,0.12)'  },
  pendiente:     { label: 'Pendiente',     color: '#fbbf24', bg: 'rgba(251,191,36,0.12)'  },
  cancelada:     { label: 'Cancelada',     color: '#f87171', bg: 'rgba(248,113,113,0.12)' },
  completada:    { label: 'Completada',    color: '#60a5fa', bg: 'rgba(96,165,250,0.12)'  },
  no_presentado: { label: 'No presentado', color: '#94a3b8', bg: 'rgba(148,163,184,0.12)' },
}

const PAGO_BADGE: Record<string, { label: string; color: string }> = {
  sin_pago:    { label: 'Sin pago',    color: 'rgba(253,252,249,0.4)' },
  pendiente:   { label: 'Pendiente',   color: '#fbbf24' },
  completado:  { label: 'Pagado',      color: '#34d399' },
  reembolsado: { label: 'Reembolsado', color: '#f87171' },
}

// ─────────────────────────────────────────────────────────────────────────────
// UTILIDADES
// ─────────────────────────────────────────────────────────────────────────────

function formatearFecha(iso: string): string {
  return new Date(iso).toLocaleDateString('es-ES', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
    timeZone: 'Europe/Madrid',
  })
}

function formatearHora(iso: string): string {
  return new Date(iso).toLocaleTimeString('es-ES', {
    hour: '2-digit', minute: '2-digit',
    timeZone: 'Europe/Madrid',
  })
}

// Devuelve la fecha de hoy en formato YYYY-MM-DD según la zona de Madrid
function fechaHoyMadrid(): string {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' })
}

// ─────────────────────────────────────────────────────────────────────────────
// HOOKS
// ─────────────────────────────────────────────────────────────────────────────

function useCitasHoy() {
  const hoy = fechaHoyMadrid()
  return useQuery<RespuestaCitas>({
    queryKey: ['citas-hoy', hoy],
    queryFn:  () =>
      fetch(`/api/dashboard/citas?fecha=${hoy}&limite=50`)
        .then(r => r.json()),
    refetchInterval: 2 * 60 * 1000, // refresca cada 2 minutos
  })
}

function useCitas(params: {
  barberiaId: string; estado: string; fecha: string; pagina: number
}) {
  const { barberiaId, estado, fecha, pagina } = params
  const qs = new URLSearchParams()
  if (barberiaId) qs.set('barberia_id', barberiaId)
  if (estado)     qs.set('estado', estado)
  if (fecha)      qs.set('fecha', fecha)
  qs.set('pagina', String(pagina))
  qs.set('limite', '20')

  return useQuery<RespuestaCitas>({
    queryKey: ['citas', barberiaId, estado, fecha, pagina],
    queryFn:  () => fetch(`/api/dashboard/citas?${qs}`).then(r => r.json()),
  })
}

function useBarberias() {
  return useQuery<{ id: string; nombre: string }[]>({
    queryKey: ['barberias-simple'],
    queryFn:  () => fetch('/api/dashboard/barberias').then(r => r.json()),
    staleTime: 5 * 60 * 1000,
  })
}

// ─────────────────────────────────────────────────────────────────────────────
// TARJETA DE CITA (usada en la vista "Hoy")
// ─────────────────────────────────────────────────────────────────────────────

function TarjetaCita({
  cita,
  onAccion,
}: {
  cita: CitaDashboard
  onAccion: (cita: CitaDashboard, accion: 'cancelar' | 'completar') => void
}) {
  const badge          = ESTADO_BADGE[cita.estado]
  const puedeCancelar  = cita.estado === 'confirmada' || cita.estado === 'pendiente'
  const puedeCompletar = cita.estado === 'confirmada'
  const hora           = formatearHora(cita.inicia_en)
  const cliente        = cita.cliente?.nombre ?? cita.cliente?.telefono ?? 'Cliente'

  return (
    <div className="tarjeta-hoy">
      {/* Hora grande */}
      <div className="tarjeta-hora">{hora}</div>

      {/* Separador */}
      <div className="tarjeta-sep" />

      {/* Información */}
      <div className="tarjeta-body">
        <p className="tarjeta-cliente">{cliente}</p>
        <p className="tarjeta-servicio">{cita.servicio?.nombre ?? '—'}</p>
        {cita.servicio?.duracion_min && (
          <p className="tarjeta-duracion">{cita.servicio.duracion_min} min</p>
        )}
        <p className="tarjeta-barbero">
          {cita.barbero?.nombre && `✂️ ${cita.barbero.nombre}`}
        </p>
        {cita.barberia?.nombre && (
          <p className="tarjeta-barberia">{cita.barberia.nombre}</p>
        )}
      </div>

      {/* Footer: estado + acciones */}
      <div className="tarjeta-footer">
        <span
          className="tarjeta-estado"
          style={{ color: badge.color, background: badge.bg }}
        >
          {badge.label}
        </span>
        <div className="tarjeta-acciones">
          {puedeCompletar && (
            <button
              className="accion-btn accion-btn--success"
              title="Marcar completada"
              onClick={() => onAccion(cita, 'completar')}
            >
              <CheckCircle2 size={13} />
            </button>
          )}
          {puedeCancelar && (
            <button
              className="accion-btn accion-btn--danger"
              title="Cancelar"
              onClick={() => onAccion(cita, 'cancelar')}
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// SECCIÓN "AGENDA DE HOY"
// ─────────────────────────────────────────────────────────────────────────────

function AgendaHoy({
  onAccion,
}: {
  onAccion: (cita: CitaDashboard, accion: 'cancelar' | 'completar') => void
}) {
  const { data, isLoading } = useCitasHoy()

  const hoy = new Date().toLocaleDateString('es-ES', {
    weekday: 'long', day: 'numeric', month: 'long',
    timeZone: 'Europe/Madrid',
  })

  const citas = (data?.citas ?? []).filter(
    c => c.estado !== 'cancelada',
  )

  return (
    <div className="agenda-hoy">
      <div className="agenda-header">
        <div className="agenda-titulo-row">
          <Clock size={14} style={{ color: '#dbb765' }} />
          <h2 className="agenda-titulo">Agenda de hoy</h2>
          <span className="agenda-fecha">{hoy}</span>
        </div>
        {!isLoading && (
          <span className="agenda-count">
            {citas.length} {citas.length === 1 ? 'cita' : 'citas'}
          </span>
        )}
      </div>

      <div className="tarjetas-scroll">
        {isLoading ? (
          // Skeletons mientras carga
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="tarjeta-hoy tarjeta-hoy--skeleton">
              <Skeleton className="h-8 w-14 mb-3 bg-white/5 rounded" />
              <Skeleton className="h-4 w-24 mb-2 bg-white/5 rounded" />
              <Skeleton className="h-3 w-20 mb-1 bg-white/5 rounded" />
              <Skeleton className="h-3 w-16 bg-white/5 rounded" />
            </div>
          ))
        ) : citas.length === 0 ? (
          <div className="agenda-vacia">
            <CalendarCheck size={22} style={{ color: 'rgba(253,252,249,0.2)', marginBottom: 8 }} />
            <span>No hay citas para hoy</span>
          </div>
        ) : (
          citas.map(cita => (
            <TarjetaCita key={cita.id} cita={cita} onAccion={onAccion} />
          ))
        )}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// PÁGINA PRINCIPAL
// ─────────────────────────────────────────────────────────────────────────────

export default function CitasPage() {
  const qc = useQueryClient()

  // Filtros de la tabla
  const [barberiaId, setBarberiaId] = useState('')
  const [estado,     setEstado]     = useState('')
  const [fecha,      setFecha]      = useState('')
  const [pagina,     setPagina]     = useState(1)

  // Diálogo de confirmación
  const [dialogAccion, setDialogAccion] = useState<{
    open:   boolean
    cita?:  CitaDashboard
    accion: 'cancelar' | 'completar'
  }>({ open: false, accion: 'cancelar' })

  const { data, isLoading } = useCitas({ barberiaId, estado, fecha, pagina })
  const { data: barberias }  = useBarberias()

  const limite   = 20
  const total    = data?.total ?? 0
  const citas    = data?.citas ?? []
  const totalPag = Math.ceil(total / limite)

  const mutarEstado = useMutation({
    mutationFn: async ({ id, nuevoEstado }: { id: string; nuevoEstado: CitaEstado }) => {
      const res = await fetch(`/api/dashboard/citas?id=${id}`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ estado: nuevoEstado }),
      })
      if (!res.ok) throw new Error('Error al actualizar')
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['citas'] })
      qc.invalidateQueries({ queryKey: ['citas-hoy'] })
      setDialogAccion({ open: false, accion: 'cancelar' })
    },
  })

  function abrirAccion(cita: CitaDashboard, accion: 'cancelar' | 'completar') {
    setDialogAccion({ open: true, cita, accion })
  }

  return (
    <div>
      {/* Cabecera */}
      <div className="dash-header">
        <div>
          <h1 className="dash-title">Citas</h1>
          <p className="dash-subtitle">
            {total > 0 ? `${total.toLocaleString('es-ES')} citas en total` : 'Sin resultados'}
          </p>
        </div>
      </div>

      {/* ── Agenda de hoy ── */}
      <AgendaHoy onAccion={abrirAccion} />

      {/* ── Filtros de la tabla ── */}
      <div className="filtros-bar">
        <Select
          value={barberiaId || '_todos'}
          onValueChange={v => { setBarberiaId(v === '_todos' ? '' : v); setPagina(1) }}
        >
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

        <Select
          value={estado || '_todos'}
          onValueChange={v => { setEstado(v === '_todos' ? '' : v); setPagina(1) }}
        >
          <SelectTrigger className="filtro-select">
            <SelectValue placeholder="Todos los estados" />
          </SelectTrigger>
          <SelectContent className="select-dark">
            <SelectItem value="_todos">Todos los estados</SelectItem>
            <SelectItem value="confirmada">Confirmada</SelectItem>
            <SelectItem value="pendiente">Pendiente</SelectItem>
            <SelectItem value="cancelada">Cancelada</SelectItem>
            <SelectItem value="completada">Completada</SelectItem>
            <SelectItem value="no_presentado">No presentado</SelectItem>
          </SelectContent>
        </Select>

        <input
          type="date"
          value={fecha}
          onChange={e => { setFecha(e.target.value); setPagina(1) }}
          className="filtro-fecha"
        />

        {(barberiaId || estado || fecha) && (
          <button
            className="btn-limpiar"
            onClick={() => { setBarberiaId(''); setEstado(''); setFecha(''); setPagina(1) }}
          >
            <X size={13} /> Limpiar
          </button>
        )}
      </div>

      {/* ── Tabla de historial ── */}
      <div className="table-wrapper">
        <table className="dash-table">
          <thead>
            <tr>
              <th>Barbería</th>
              <th>Cliente</th>
              <th>Barbero</th>
              <th>Servicio</th>
              <th>Fecha</th>
              <th>Estado</th>
              <th>Pago</th>
              <th>Acciones</th>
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
              : citas.length === 0
              ? (
                  <tr>
                    <td colSpan={8} className="empty-cell">
                      <CalendarCheck size={24} className="empty-icon" />
                      <span>No hay citas con los filtros aplicados</span>
                    </td>
                  </tr>
                )
              : citas.map(cita => {
                  const estadoBadge    = ESTADO_BADGE[cita.estado]
                  const pagoBadge      = PAGO_BADGE[cita.estado_pago] ?? PAGO_BADGE.sin_pago
                  const puedeCancelar  = cita.estado === 'confirmada' || cita.estado === 'pendiente'
                  const puedeCompletar = cita.estado === 'confirmada'

                  return (
                    <tr key={cita.id}>
                      <td className="cell-primary">{cita.barberia?.nombre ?? '—'}</td>
                      <td>
                        <span className="cell-primary">{cita.cliente?.nombre ?? '—'}</span>
                        <br />
                        <span className="cell-sub">{cita.cliente?.telefono ?? ''}</span>
                      </td>
                      <td>{cita.barbero?.nombre ?? '—'}</td>
                      <td>
                        <span>{cita.servicio?.nombre ?? '—'}</span>
                        {cita.servicio?.duracion_min && (
                          <span className="cell-sub"> · {cita.servicio.duracion_min} min</span>
                        )}
                      </td>
                      <td className="cell-date">{formatearFecha(cita.inicia_en)}</td>
                      <td>
                        <span className="estado-badge" style={{ color: estadoBadge.color, background: estadoBadge.bg }}>
                          {estadoBadge.label}
                        </span>
                      </td>
                      <td>
                        <span className="cell-sub" style={{ color: pagoBadge.color }}>
                          {pagoBadge.label}
                        </span>
                      </td>
                      <td>
                        <div className="acciones-row">
                          {puedeCompletar && (
                            <button
                              className="accion-btn accion-btn--success"
                              title="Marcar completada"
                              onClick={() => abrirAccion(cita, 'completar')}
                            >
                              <CheckCircle2 size={14} />
                            </button>
                          )}
                          {puedeCancelar && (
                            <button
                              className="accion-btn accion-btn--danger"
                              title="Cancelar cita"
                              onClick={() => abrirAccion(cita, 'cancelar')}
                            >
                              <X size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
          </tbody>
        </table>
      </div>

      {/* Paginación */}
      {totalPag > 1 && (
        <div className="paginacion">
          <span className="pag-info">
            Página {pagina} de {totalPag} · {total} resultados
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

      {/* ── Diálogo de confirmación ── */}
      <Dialog open={dialogAccion.open} onOpenChange={open => setDialogAccion(d => ({ ...d, open }))}>
        <DialogContent className="dialog-dark">
          <DialogHeader>
            <DialogTitle className="dialog-title">
              {dialogAccion.accion === 'cancelar' ? 'Cancelar cita' : 'Marcar como completada'}
            </DialogTitle>
          </DialogHeader>
          {dialogAccion.cita && (
            <div className="confirm-info">
              <AlertCircle
                size={16}
                style={{ color: dialogAccion.accion === 'cancelar' ? '#f87171' : '#34d399', flexShrink: 0 }}
              />
              <div>
                <p className="confirm-cliente">
                  {dialogAccion.cita.cliente?.nombre ?? dialogAccion.cita.cliente?.telefono ?? 'Cliente'}
                </p>
                <p className="confirm-detalle">
                  {dialogAccion.cita.servicio?.nombre} · {formatearFecha(dialogAccion.cita.inicia_en)}
                </p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setDialogAccion(d => ({ ...d, open: false }))}
              className="btn-ghost"
            >
              Volver
            </Button>
            <Button
              onClick={() => {
                if (!dialogAccion.cita) return
                mutarEstado.mutate({
                  id: dialogAccion.cita.id,
                  nuevoEstado: dialogAccion.accion === 'cancelar' ? 'cancelada' : 'completada',
                })
              }}
              disabled={mutarEstado.isPending}
              className={dialogAccion.accion === 'cancelar' ? 'btn-danger' : 'btn-gold'}
            >
              {mutarEstado.isPending
                ? 'Guardando…'
                : dialogAccion.accion === 'cancelar'
                ? 'Sí, cancelar'
                : 'Sí, completada'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <style>{`
        .dash-header { display:flex; align-items:center; justify-content:space-between; margin-bottom:24px; }
        .dash-title  { font-family:var(--font-fraunces,serif); font-size:26px; font-weight:600; color:#fdfcf9; margin:0 0 4px; }
        .dash-subtitle { font-size:13px; color:rgba(253,252,249,0.4); margin:0; }

        /* ── Agenda Hoy ── */
        .agenda-hoy { background:rgba(219,183,101,0.04); border:1px solid rgba(219,183,101,0.14); border-radius:16px; padding:18px 20px; margin-bottom:24px; }
        .agenda-header { display:flex; align-items:center; justify-content:space-between; margin-bottom:14px; }
        .agenda-titulo-row { display:flex; align-items:center; gap:8px; }
        .agenda-titulo { font-family:var(--font-fraunces,serif); font-size:15px; font-weight:600; color:#fdfcf9; margin:0; }
        .agenda-fecha { font-size:12px; color:rgba(253,252,249,0.35); text-transform:capitalize; }
        .agenda-count { font-size:12px; color:rgba(219,183,101,0.7); font-weight:600; background:rgba(219,183,101,0.1); padding:3px 10px; border-radius:12px; }

        .tarjetas-scroll { display:flex; gap:12px; overflow-x:auto; padding-bottom:4px; }
        .tarjetas-scroll::-webkit-scrollbar { height:4px; }
        .tarjetas-scroll::-webkit-scrollbar-track { background:transparent; }
        .tarjetas-scroll::-webkit-scrollbar-thumb { background:rgba(219,183,101,0.2); border-radius:2px; }

        /* Tarjeta individual */
        .tarjeta-hoy { min-width:180px; max-width:200px; flex-shrink:0; background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.08); border-radius:12px; padding:14px; display:flex; flex-direction:column; gap:0; transition:border-color 0.15s; }
        .tarjeta-hoy:hover { border-color:rgba(219,183,101,0.25); }
        .tarjeta-hoy--skeleton { gap:0; }
        .tarjeta-hora { font-family:var(--font-fraunces,serif); font-size:22px; font-weight:600; color:#dbb765; line-height:1; margin-bottom:10px; }
        .tarjeta-sep { height:1px; background:rgba(255,255,255,0.06); margin-bottom:10px; }
        .tarjeta-body { flex:1; }
        .tarjeta-cliente { font-size:13px; font-weight:600; color:#fdfcf9; margin:0 0 3px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        .tarjeta-servicio { font-size:12px; color:rgba(253,252,249,0.6); margin:0 0 2px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        .tarjeta-duracion { font-size:11px; color:rgba(253,252,249,0.3); margin:0 0 4px; }
        .tarjeta-barbero { font-size:11.5px; color:rgba(253,252,249,0.45); margin:0 0 2px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        .tarjeta-barberia { font-size:11px; color:rgba(219,183,101,0.5); margin:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        .tarjeta-footer { display:flex; align-items:center; justify-content:space-between; margin-top:10px; padding-top:10px; border-top:1px solid rgba(255,255,255,0.06); }
        .tarjeta-estado { font-size:10.5px; font-weight:700; padding:2px 7px; border-radius:5px; }
        .tarjeta-acciones { display:flex; gap:4px; }

        .agenda-vacia { display:flex; flex-direction:column; align-items:center; justify-content:center; padding:28px; width:100%; color:rgba(253,252,249,0.3); font-size:13px; }

        /* ── Filtros ── */
        .filtros-bar { display:flex; align-items:center; gap:10px; margin-bottom:20px; flex-wrap:wrap; }
        .filtro-select { height:36px; background:rgba(255,255,255,0.04) !important; border:1px solid rgba(255,255,255,0.1) !important; color:#fdfcf9 !important; font-size:13px; border-radius:8px; min-width:180px; }
        .filtro-fecha { height:36px; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.1); color:#fdfcf9; font-size:13px; border-radius:8px; padding:0 10px; outline:none; }
        .filtro-fecha::-webkit-calendar-picker-indicator { filter:invert(0.7); cursor:pointer; }
        .filtro-fecha:focus { border-color:rgba(219,183,101,0.4); }
        .btn-limpiar { display:inline-flex; align-items:center; gap:5px; height:36px; padding:0 12px; background:rgba(248,113,113,0.1); color:#f87171; border:1px solid rgba(248,113,113,0.2); border-radius:8px; font-size:12.5px; cursor:pointer; transition:background 0.15s; }
        .btn-limpiar:hover { background:rgba(248,113,113,0.18); }
        .select-dark { background:#0d0d14 !important; border:1px solid rgba(255,255,255,0.1) !important; color:#fdfcf9 !important; }

        /* ── Tabla ── */
        .table-wrapper { background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.07); border-radius:14px; overflow:hidden; }
        .dash-table { width:100%; border-collapse:collapse; font-size:13px; }
        .dash-table thead tr { border-bottom:1px solid rgba(255,255,255,0.07); }
        .dash-table th { padding:11px 14px; text-align:left; font-size:11px; font-weight:600; color:rgba(253,252,249,0.35); text-transform:uppercase; letter-spacing:0.07em; white-space:nowrap; }
        .dash-table td { padding:10px 14px; color:rgba(253,252,249,0.75); border-bottom:1px solid rgba(255,255,255,0.04); vertical-align:middle; }
        .dash-table tbody tr:last-child td { border-bottom:none; }
        .dash-table tbody tr:hover td { background:rgba(255,255,255,0.02); }

        .cell-primary { font-weight:500; color:#fdfcf9; }
        .cell-sub     { font-size:11.5px; color:rgba(253,252,249,0.4); }
        .cell-date    { font-size:12px; color:rgba(253,252,249,0.5); white-space:nowrap; }
        .estado-badge { display:inline-flex; align-items:center; padding:3px 8px; border-radius:6px; font-size:11.5px; font-weight:600; white-space:nowrap; }

        .acciones-row { display:flex; gap:4px; align-items:center; }
        .accion-btn { width:28px; height:28px; border-radius:6px; border:none; cursor:pointer; display:flex; align-items:center; justify-content:center; transition:background 0.15s; }
        .accion-btn--success { background:rgba(52,211,153,0.1); color:#34d399; }
        .accion-btn--success:hover { background:rgba(52,211,153,0.2); }
        .accion-btn--danger  { background:rgba(248,113,113,0.1); color:#f87171; }
        .accion-btn--danger:hover  { background:rgba(248,113,113,0.2); }

        .empty-cell { text-align:center; padding:48px !important; color:rgba(253,252,249,0.3); }
        .empty-icon { margin:0 auto 10px; display:block; color:rgba(253,252,249,0.2); }

        /* ── Paginación ── */
        .paginacion { display:flex; align-items:center; justify-content:space-between; margin-top:16px; padding:0 4px; }
        .pag-info { font-size:12.5px; color:rgba(253,252,249,0.4); }
        .pag-botones { display:flex; gap:8px; }
        .pag-btn { display:inline-flex; align-items:center; gap:4px; height:32px; padding:0 12px; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.1); color:rgba(253,252,249,0.6); border-radius:7px; font-size:12.5px; cursor:pointer; transition:background 0.15s; }
        .pag-btn:hover:not(:disabled) { background:rgba(219,183,101,0.08); color:#dbb765; border-color:rgba(219,183,101,0.2); }
        .pag-btn:disabled { opacity:0.35; cursor:not-allowed; }

        /* ── Diálogos ── */
        .dialog-dark { background:#0d0d14 !important; border:1px solid rgba(255,255,255,0.1) !important; color:#fdfcf9 !important; }
        .dialog-title { color:#fdfcf9; font-family:var(--font-fraunces,serif); font-size:18px; }
        .confirm-info { display:flex; gap:12px; align-items:flex-start; background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.07); border-radius:10px; padding:14px; margin:8px 0; }
        .confirm-cliente { font-size:14px; font-weight:600; color:#fdfcf9; margin:0 0 4px; }
        .confirm-detalle { font-size:12px; color:rgba(253,252,249,0.4); margin:0; }
        .btn-ghost  { color:rgba(253,252,249,0.5); font-size:13px; }
        .btn-gold   { background:linear-gradient(135deg,#dbb765,#f2d999); color:#060609 !important; font-weight:600; font-size:12.5px; border:none; border-radius:8px; }
        .btn-danger { background:rgba(248,113,113,0.15); color:#f87171 !important; border:1px solid rgba(248,113,113,0.3); font-size:12.5px; font-weight:500; border-radius:8px; }
        .btn-danger:hover { background:rgba(248,113,113,0.25); }
      `}</style>
    </div>
  )
}
