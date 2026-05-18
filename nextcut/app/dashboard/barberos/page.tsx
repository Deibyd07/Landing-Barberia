'use client'

import { useState, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Scissors, Plus, Pencil, Trash2, AlertCircle, Phone, Search, X } from 'lucide-react'
import type { HorarioSemanal } from '@/lib/types/database'

// ─────────────────────────────────────────────────────────────────────────────
// TIPOS
// ─────────────────────────────────────────────────────────────────────────────

type BarberoFila = {
  id:          string
  barberia_id: string
  nombre:      string
  horario:     HorarioSemanal
  telefono:    string | null
  barberia:    { id: string; nombre: string } | null
}

// ─────────────────────────────────────────────────────────────────────────────
// CONSTANTES DE HORARIO
// ─────────────────────────────────────────────────────────────────────────────

const DIAS_ORDEN = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'] as const
type DiaSemana = typeof DIAS_ORDEN[number]

const DIAS_LABEL: Record<DiaSemana, string> = {
  lunes: 'Lunes', martes: 'Martes', miercoles: 'Miércoles',
  jueves: 'Jueves', viernes: 'Viernes', sabado: 'Sábado', domingo: 'Domingo',
}
const DIAS_CORTO: Record<DiaSemana, string> = {
  lunes: 'Lun', martes: 'Mar', miercoles: 'Mié',
  jueves: 'Jue', viernes: 'Vie', sabado: 'Sáb', domingo: 'Dom',
}

// ─────────────────────────────────────────────────────────────────────────────
// UTILIDADES DE HORARIO
// ─────────────────────────────────────────────────────────────────────────────

function horaCorta(h: string): string {
  const [hh, mm] = h.split(':')
  return mm === '00' ? `${parseInt(hh)}h` : `${parseInt(hh)}:${mm}h`
}

function resumirHorario(horario: HorarioSemanal | null): string {
  if (!horario) return '—'
  const activos = DIAS_ORDEN.filter(d => horario[d] != null)
  if (activos.length === 0) return 'Sin horario'

  // Agrupa días consecutivos con el mismo turno de inicio y fin
  const grupos: { dias: DiaSemana[]; inicio: string; fin: string }[] = []

  for (const dia of activos) {
    const turno = horario[dia]!
    const ultimo = grupos[grupos.length - 1]
    if (ultimo && ultimo.inicio === turno.inicio && ultimo.fin === turno.fin) {
      const idxActual = DIAS_ORDEN.indexOf(dia)
      const idxUltimo = DIAS_ORDEN.indexOf(ultimo.dias[ultimo.dias.length - 1])
      if (idxActual === idxUltimo + 1) {
        ultimo.dias.push(dia)
        continue
      }
    }
    grupos.push({ dias: [dia], inicio: turno.inicio, fin: turno.fin })
  }

  return grupos
    .map(g => {
      const desde = DIAS_CORTO[g.dias[0]]
      const hasta = g.dias.length > 1 ? `-${DIAS_CORTO[g.dias[g.dias.length - 1]]}` : ''
      return `${desde}${hasta} ${horaCorta(g.inicio)}-${horaCorta(g.fin)}`
    })
    .join(', ')
}

// Un barbero se considera activo si tiene al menos un día configurado en su horario
function esActivo(horario: HorarioSemanal | null): boolean {
  if (!horario) return false
  return DIAS_ORDEN.some(d => horario[d] != null)
}

function toggleDia(dia: DiaSemana, horario: HorarioSemanal): HorarioSemanal {
  if (horario[dia]) {
    const copia = { ...horario }
    delete copia[dia]
    return copia
  }
  return { ...horario, [dia]: { inicio: '09:00', fin: '19:00' } }
}

function actualizarTurno(
  dia: DiaSemana,
  campo: 'inicio' | 'fin',
  valor: string,
  horario: HorarioSemanal,
): HorarioSemanal {
  const turnoActual = horario[dia] ?? { inicio: '09:00', fin: '19:00' }
  return { ...horario, [dia]: { ...turnoActual, [campo]: valor } }
}

// ─────────────────────────────────────────────────────────────────────────────
// HOOKS
// ─────────────────────────────────────────────────────────────────────────────

function useBarberos(barberiaId: string, q: string) {
  const qs = new URLSearchParams()
  if (barberiaId) qs.set('barberia_id', barberiaId)
  if (q)          qs.set('q', q)

  return useQuery<BarberoFila[]>({
    queryKey: ['barberos', barberiaId, q],
    queryFn: () => fetch(`/api/dashboard/barberos?${qs}`).then(r => r.json()),
  })
}

function useBarberias() {
  return useQuery<{ id: string; nombre: string }[]>({
    queryKey: ['barberias-simple'],
    queryFn: () => fetch('/api/dashboard/barberias').then(r => r.json()),
    staleTime: 5 * 60 * 1000,
  })
}

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENTE: EDITOR DE HORARIO
// ─────────────────────────────────────────────────────────────────────────────

function HorarioEditor({
  horario,
  onChange,
}: {
  horario: HorarioSemanal
  onChange: (h: HorarioSemanal) => void
}) {
  return (
    <div className="horario-editor">
      {DIAS_ORDEN.map(dia => {
        const activo = horario[dia] != null
        const turno  = horario[dia] ?? { inicio: '09:00', fin: '19:00' }
        return (
          <div key={dia} className="horario-fila">
            <Switch
              checked={activo}
              onCheckedChange={() => onChange(toggleDia(dia, horario))}
              className="horario-switch"
            />
            <span className={`horario-dia ${activo ? 'horario-dia--activo' : ''}`}>
              {DIAS_LABEL[dia]}
            </span>
            {activo ? (
              <div className="horario-horas">
                <input
                  type="time"
                  value={turno.inicio}
                  onChange={e => onChange(actualizarTurno(dia, 'inicio', e.target.value, horario))}
                  className="time-input"
                />
                <span className="time-sep">—</span>
                <input
                  type="time"
                  value={turno.fin}
                  onChange={e => onChange(actualizarTurno(dia, 'fin', e.target.value, horario))}
                  className="time-input"
                />
              </div>
            ) : (
              <span className="horario-libre">Día libre</span>
            )}
          </div>
        )
      })}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// PÁGINA PRINCIPAL
// ─────────────────────────────────────────────────────────────────────────────

export default function BarberosPage() {
  const qc = useQueryClient()

  // Filtros
  const [barberiaId, setBarberiaId] = useState('')
  const [busqueda,   setBusqueda]   = useState('')
  const [inputQ,     setInputQ]     = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const { data: barberos, isLoading } = useBarberos(barberiaId, busqueda)
  const { data: barberias }           = useBarberias()

  const lista = barberos ?? []

  // ── Estado de diálogos ──
  const [modoDialog, setModoDialog] = useState<'crear' | 'editar' | null>(null)
  const [editando,   setEditando]   = useState<BarberoFila | null>(null)
  const [eliminando, setEliminando] = useState<BarberoFila | null>(null)

  // ── Campos del formulario ──
  const [formNombre,     setFormNombre]     = useState('')
  const [formTelefono,   setFormTelefono]   = useState('')
  const [formBarberiaId, setFormBarberiaId] = useState('')
  const [formHorario,    setFormHorario]    = useState<HorarioSemanal>({})

  // ── Mutaciones ──
  const mutarCrear = useMutation({
    mutationFn: async () => {
      const res = await fetch('/api/dashboard/barberos', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          nombre:      formNombre.trim(),
          telefono:    formTelefono.trim() || null,
          barberia_id: formBarberiaId,
          horario:     formHorario,
        }),
      })
      if (!res.ok) throw new Error('Error al crear')
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['barberos'] })
      setModoDialog(null)
    },
  })

  const mutarEditar = useMutation({
    mutationFn: async () => {
      if (!editando) return
      const res = await fetch(`/api/dashboard/barberos?id=${editando.id}`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          nombre:   formNombre.trim(),
          telefono: formTelefono.trim() || null,
          horario:  formHorario,
        }),
      })
      if (!res.ok) throw new Error('Error al guardar')
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['barberos'] })
      setModoDialog(null)
      setEditando(null)
    },
  })

  const mutarEliminar = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/dashboard/barberos?id=${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Error al eliminar')
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['barberos'] })
      setEliminando(null)
    },
  })

  // ── Abrir diálogos ──
  function abrirCrear() {
    setFormNombre('')
    setFormTelefono('')
    setFormBarberiaId(barberias?.[0]?.id ?? '')
    setFormHorario({})
    setModoDialog('crear')
  }

  function abrirEditar(barbero: BarberoFila) {
    setEditando(barbero)
    setFormNombre(barbero.nombre)
    setFormTelefono(barbero.telefono ?? '')
    setFormHorario(barbero.horario ?? {})
    setModoDialog('editar')
  }

  function handleBuscar(e: React.KeyboardEvent) {
    if (e.key === 'Enter') setBusqueda(inputQ)
  }

  function limpiarFiltros() {
    setBarberiaId('')
    setBusqueda('')
    setInputQ('')
  }

  const hayFiltros = barberiaId || busqueda

  return (
    <div>
      {/* ── Cabecera ── */}
      <div className="dash-header">
        <div>
          <h1 className="dash-title">Barberos</h1>
          <p className="dash-subtitle">
            {isLoading ? 'Cargando…' : `${lista.length} barbero${lista.length !== 1 ? 's' : ''} registrado${lista.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        <button className="btn-nuevo" onClick={abrirCrear}>
          <Plus size={14} />
          Nuevo barbero
        </button>
      </div>

      {/* ── Filtros ── */}
      <div className="filtros-bar">
        <Select
          value={barberiaId || '_todos'}
          onValueChange={v => setBarberiaId(v === '_todos' ? '' : v)}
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

        <div className="search-wrap">
          <Search size={14} className="search-icon" />
          <input
            ref={inputRef}
            type="text"
            value={inputQ}
            placeholder="Buscar por nombre… (Enter)"
            className="search-input"
            onChange={e => setInputQ(e.target.value)}
            onKeyDown={handleBuscar}
          />
          {inputQ && (
            <button className="search-clear" onClick={() => { setInputQ(''); setBusqueda('') }}>
              <X size={12} />
            </button>
          )}
        </div>

        {hayFiltros && (
          <button className="btn-limpiar" onClick={limpiarFiltros}>
            <X size={13} /> Limpiar
          </button>
        )}
      </div>

      {/* ── Tabla ── */}
      <div className="table-wrapper">
        <table className="dash-table">
          <thead>
            <tr>
              <th>Barbero</th>
              <th>Barbería</th>
              <th>Teléfono</th>
              <th>Horario</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {isLoading
              ? Array.from({ length: 7 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 6 }).map((__, j) => (
                      <td key={j}><Skeleton className="h-4 w-full bg-white/5" /></td>
                    ))}
                  </tr>
                ))
              : lista.length === 0
              ? (
                  <tr>
                    <td colSpan={6} className="empty-cell">
                      <Scissors size={24} className="empty-icon" />
                      <span>
                        {hayFiltros
                          ? 'No hay barberos con los filtros aplicados'
                          : 'No hay barberos registrados aún'}
                      </span>
                    </td>
                  </tr>
                )
              : lista.map(b => {
                  const activo   = esActivo(b.horario)
                  const resumen  = resumirHorario(b.horario)

                  return (
                    <tr key={b.id}>
                      <td>
                        <div className="cell-nombre">
                          <div className="barbero-avatar">
                            {b.nombre.charAt(0).toUpperCase()}
                          </div>
                          <span className="cell-primary">{b.nombre}</span>
                        </div>
                      </td>
                      <td className="cell-barberia">{b.barberia?.nombre ?? '—'}</td>
                      <td>
                        {b.telefono
                          ? <span className="cell-tel">{b.telefono}</span>
                          : <span className="cell-vacio">—</span>}
                      </td>
                      <td className="cell-horario" title={resumen}>{resumen}</td>
                      <td>
                        <span className={`estado-badge estado-badge--${activo ? 'activo' : 'inactivo'}`}>
                          {activo ? 'Activo' : 'Sin horario'}
                        </span>
                      </td>
                      <td>
                        <div className="acciones-row">
                          <button
                            className="accion-btn accion-btn--edit"
                            title="Editar barbero"
                            onClick={() => abrirEditar(b)}
                          >
                            <Pencil size={13} />
                          </button>
                          <button
                            className="accion-btn accion-btn--danger"
                            title="Eliminar barbero"
                            onClick={() => setEliminando(b)}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
          </tbody>
        </table>
      </div>

      {/* ── Diálogo Crear ── */}
      <Dialog open={modoDialog === 'crear'} onOpenChange={open => !open && setModoDialog(null)}>
        <DialogContent className="dialog-dark">
          <DialogHeader>
            <DialogTitle className="dialog-title">Nuevo barbero</DialogTitle>
          </DialogHeader>

          <div className="form-grid">
            <div className="form-campo">
              <label className="form-label">Nombre *</label>
              <input
                type="text"
                value={formNombre}
                onChange={e => setFormNombre(e.target.value)}
                placeholder="Ej: Carlos García"
                className="form-input"
              />
            </div>

            <div className="form-campo">
              <label className="form-label">Barbería *</label>
              <Select value={formBarberiaId} onValueChange={setFormBarberiaId}>
                <SelectTrigger className="form-select">
                  <SelectValue placeholder="Selecciona barbería" />
                </SelectTrigger>
                <SelectContent className="select-dark">
                  {(barberias ?? []).map(bb => (
                    <SelectItem key={bb.id} value={bb.id}>{bb.nombre}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="form-campo">
              <label className="form-label">
                <Phone size={12} style={{ display: 'inline', marginRight: 4 }} />
                Teléfono WhatsApp
              </label>
              <input
                type="tel"
                value={formTelefono}
                onChange={e => setFormTelefono(e.target.value)}
                placeholder="+34 600 000 000"
                className="form-input"
              />
            </div>
          </div>

          <div className="form-campo" style={{ marginTop: 4 }}>
            <label className="form-label">Horario semanal</label>
            <HorarioEditor horario={formHorario} onChange={setFormHorario} />
          </div>

          <DialogFooter>
            <Button variant="ghost" className="btn-ghost" onClick={() => setModoDialog(null)}>
              Cancelar
            </Button>
            <Button
              className="btn-gold"
              disabled={!formNombre.trim() || !formBarberiaId || mutarCrear.isPending}
              onClick={() => mutarCrear.mutate()}
            >
              {mutarCrear.isPending ? 'Guardando…' : 'Crear barbero'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Diálogo Editar ── */}
      <Dialog open={modoDialog === 'editar'} onOpenChange={open => { if (!open) { setModoDialog(null); setEditando(null) } }}>
        <DialogContent className="dialog-dark">
          <DialogHeader>
            <DialogTitle className="dialog-title">Editar barbero</DialogTitle>
          </DialogHeader>

          {editando && (
            <div className="edit-barberia-tag">
              <span>Barbería: </span>
              <strong>{editando.barberia?.nombre ?? '—'}</strong>
            </div>
          )}

          <div className="form-grid">
            <div className="form-campo">
              <label className="form-label">Nombre *</label>
              <input
                type="text"
                value={formNombre}
                onChange={e => setFormNombre(e.target.value)}
                className="form-input"
              />
            </div>

            <div className="form-campo">
              <label className="form-label">
                <Phone size={12} style={{ display: 'inline', marginRight: 4 }} />
                Teléfono WhatsApp
              </label>
              <input
                type="tel"
                value={formTelefono}
                onChange={e => setFormTelefono(e.target.value)}
                placeholder="+34 600 000 000"
                className="form-input"
              />
            </div>
          </div>

          <div className="form-campo" style={{ marginTop: 4 }}>
            <label className="form-label">Horario semanal</label>
            <HorarioEditor horario={formHorario} onChange={setFormHorario} />
          </div>

          <DialogFooter>
            <Button variant="ghost" className="btn-ghost" onClick={() => { setModoDialog(null); setEditando(null) }}>
              Cancelar
            </Button>
            <Button
              className="btn-gold"
              disabled={!formNombre.trim() || mutarEditar.isPending}
              onClick={() => mutarEditar.mutate()}
            >
              {mutarEditar.isPending ? 'Guardando…' : 'Guardar cambios'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Diálogo Eliminar ── */}
      <Dialog open={!!eliminando} onOpenChange={open => !open && setEliminando(null)}>
        <DialogContent className="dialog-dark">
          <DialogHeader>
            <DialogTitle className="dialog-title">Eliminar barbero</DialogTitle>
          </DialogHeader>

          {eliminando && (
            <div className="confirm-info">
              <AlertCircle size={16} style={{ color: '#f87171', flexShrink: 0 }} />
              <div>
                <p className="confirm-nombre">{eliminando.nombre}</p>
                <p className="confirm-detalle">
                  {eliminando.barberia?.nombre} · Esta acción no se puede deshacer.
                </p>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="ghost" className="btn-ghost" onClick={() => setEliminando(null)}>
              Cancelar
            </Button>
            <Button
              className="btn-danger"
              disabled={mutarEliminar.isPending}
              onClick={() => eliminando && mutarEliminar.mutate(eliminando.id)}
            >
              {mutarEliminar.isPending ? 'Eliminando…' : 'Sí, eliminar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <style>{`
        .dash-header { display:flex; align-items:center; justify-content:space-between; margin-bottom:24px; }
        .dash-title  { font-family:var(--font-fraunces,serif); font-size:26px; font-weight:600; color:#fdfcf9; margin:0 0 4px; }
        .dash-subtitle { font-size:13px; color:rgba(253,252,249,0.4); margin:0; }

        .btn-nuevo { display:inline-flex; align-items:center; gap:7px; height:36px; padding:0 16px; background:linear-gradient(135deg,#dbb765,#f2d999); color:#060609; font-size:13px; font-weight:600; border-radius:9px; border:none; cursor:pointer; transition:opacity 0.15s; white-space:nowrap; }
        .btn-nuevo:hover { opacity:0.88; }

        /* ── Filtros ── */
        .filtros-bar { display:flex; align-items:center; gap:10px; margin-bottom:20px; flex-wrap:wrap; }
        .filtro-select { height:36px; background:rgba(255,255,255,0.04) !important; border:1px solid rgba(255,255,255,0.1) !important; color:#fdfcf9 !important; font-size:13px; border-radius:8px; min-width:200px; }
        .select-dark { background:#0d0d14 !important; border:1px solid rgba(255,255,255,0.1) !important; color:#fdfcf9 !important; }

        .search-wrap { position:relative; display:flex; align-items:center; }
        .search-icon { position:absolute; left:10px; color:rgba(253,252,249,0.35); pointer-events:none; }
        .search-input { height:36px; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.1); color:#fdfcf9; font-size:13px; border-radius:8px; padding:0 32px 0 32px; outline:none; width:220px; }
        .search-input::placeholder { color:rgba(253,252,249,0.3); }
        .search-input:focus { border-color:rgba(219,183,101,0.4); }
        .search-clear { position:absolute; right:8px; background:none; border:none; cursor:pointer; color:rgba(253,252,249,0.4); display:flex; align-items:center; padding:2px; }
        .search-clear:hover { color:rgba(253,252,249,0.7); }

        .btn-limpiar { display:inline-flex; align-items:center; gap:5px; height:36px; padding:0 12px; background:rgba(248,113,113,0.1); color:#f87171; border:1px solid rgba(248,113,113,0.2); border-radius:8px; font-size:12.5px; cursor:pointer; transition:background 0.15s; }
        .btn-limpiar:hover { background:rgba(248,113,113,0.18); }

        /* ── Tabla ── */
        .table-wrapper { background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.07); border-radius:14px; overflow:hidden; }
        .dash-table { width:100%; border-collapse:collapse; font-size:13px; }
        .dash-table thead tr { border-bottom:1px solid rgba(255,255,255,0.07); }
        .dash-table th { padding:11px 14px; text-align:left; font-size:11px; font-weight:600; color:rgba(253,252,249,0.35); text-transform:uppercase; letter-spacing:0.07em; white-space:nowrap; }
        .dash-table td { padding:10px 14px; color:rgba(253,252,249,0.75); border-bottom:1px solid rgba(255,255,255,0.04); vertical-align:middle; }
        .dash-table tbody tr:last-child td { border-bottom:none; }
        .dash-table tbody tr:hover td { background:rgba(255,255,255,0.02); }

        .cell-nombre { display:flex; align-items:center; gap:10px; }
        .barbero-avatar { width:30px; height:30px; border-radius:50%; background:linear-gradient(135deg,rgba(219,183,101,0.2),rgba(219,183,101,0.08)); border:1px solid rgba(219,183,101,0.2); display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:700; color:#dbb765; flex-shrink:0; }
        .cell-primary { font-weight:500; color:#fdfcf9; }
        .cell-barberia { font-size:12.5px; color:rgba(219,183,101,0.75); }
        .cell-tel { font-family:monospace; font-size:12.5px; color:rgba(253,252,249,0.65); }
        .cell-vacio { color:rgba(253,252,249,0.2); }
        .cell-horario { font-size:12px; color:rgba(253,252,249,0.55); max-width:260px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }

        .estado-badge { display:inline-flex; align-items:center; padding:3px 9px; border-radius:20px; font-size:11.5px; font-weight:600; white-space:nowrap; }
        .estado-badge--activo   { background:rgba(52,211,153,0.12); color:#34d399; }
        .estado-badge--inactivo { background:rgba(148,163,184,0.1); color:#94a3b8; }

        .acciones-row { display:flex; gap:5px; align-items:center; }
        .accion-btn { width:28px; height:28px; border-radius:6px; border:none; cursor:pointer; display:flex; align-items:center; justify-content:center; transition:background 0.15s; }
        .accion-btn--edit   { background:rgba(96,165,250,0.1);  color:#60a5fa; }
        .accion-btn--edit:hover   { background:rgba(96,165,250,0.2); }
        .accion-btn--danger { background:rgba(248,113,113,0.1); color:#f87171; }
        .accion-btn--danger:hover { background:rgba(248,113,113,0.2); }

        .empty-cell { text-align:center; padding:48px !important; color:rgba(253,252,249,0.3); }
        .empty-icon { margin:0 auto 10px; display:block; color:rgba(253,252,249,0.2); }

        /* ── Diálogos ── */
        .dialog-dark  { background:#0d0d14 !important; border:1px solid rgba(255,255,255,0.1) !important; color:#fdfcf9 !important; max-height:90vh; overflow-y:auto; }
        .dialog-title { color:#fdfcf9; font-family:var(--font-fraunces,serif); font-size:18px; }

        .edit-barberia-tag { font-size:12.5px; color:rgba(253,252,249,0.45); background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.07); border-radius:7px; padding:7px 12px; margin-bottom:4px; }
        .edit-barberia-tag strong { color:rgba(219,183,101,0.8); }

        /* Formulario */
        .form-grid  { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
        .form-campo { display:flex; flex-direction:column; gap:5px; }
        .form-label { font-size:11.5px; font-weight:600; color:rgba(253,252,249,0.45); text-transform:uppercase; letter-spacing:0.06em; }
        .form-input { height:36px; background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.1); color:#fdfcf9; font-size:13px; border-radius:8px; padding:0 12px; outline:none; width:100%; }
        .form-input:focus { border-color:rgba(219,183,101,0.4); }
        .form-input::placeholder { color:rgba(253,252,249,0.3); }
        .form-select { height:36px; background:rgba(255,255,255,0.05) !important; border:1px solid rgba(255,255,255,0.1) !important; color:#fdfcf9 !important; font-size:13px; border-radius:8px; }

        /* Editor de horario */
        .horario-editor { background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.07); border-radius:10px; overflow:hidden; }
        .horario-fila { display:flex; align-items:center; gap:12px; padding:9px 14px; border-bottom:1px solid rgba(255,255,255,0.05); }
        .horario-fila:last-child { border-bottom:none; }
        .horario-switch { flex-shrink:0; }
        .horario-dia { font-size:13px; color:rgba(253,252,249,0.35); min-width:80px; font-weight:500; }
        .horario-dia--activo { color:#fdfcf9; }
        .horario-horas { display:flex; align-items:center; gap:6px; margin-left:auto; }
        .time-input { height:30px; width:82px; background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.1); color:#fdfcf9; font-size:12.5px; border-radius:6px; padding:0 8px; outline:none; }
        .time-input:focus { border-color:rgba(219,183,101,0.4); }
        .time-sep { color:rgba(253,252,249,0.3); font-size:12px; }
        .horario-libre { margin-left:auto; font-size:12px; color:rgba(253,252,249,0.2); font-style:italic; }

        /* Confirmación eliminar */
        .confirm-info { display:flex; gap:12px; align-items:flex-start; background:rgba(248,113,113,0.05); border:1px solid rgba(248,113,113,0.15); border-radius:10px; padding:14px; margin:4px 0; }
        .confirm-nombre { font-size:14px; font-weight:600; color:#fdfcf9; margin:0 0 4px; }
        .confirm-detalle { font-size:12px; color:rgba(253,252,249,0.4); margin:0; }

        .btn-ghost  { color:rgba(253,252,249,0.5); font-size:13px; }
        .btn-gold   { background:linear-gradient(135deg,#dbb765,#f2d999); color:#060609 !important; font-weight:600; font-size:12.5px; border:none; border-radius:8px; }
        .btn-danger { background:rgba(248,113,113,0.15); color:#f87171 !important; border:1px solid rgba(248,113,113,0.3); font-size:12.5px; font-weight:500; border-radius:8px; }
        .btn-danger:hover { background:rgba(248,113,113,0.25); }
      `}</style>
    </div>
  )
}
