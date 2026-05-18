'use client'

import { useEffect, useState, useTransition } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { ArrowLeft, Plus, Pencil, Trash2, Power, PowerOff, Phone, CreditCard } from 'lucide-react'
import type { Barberia, Barbero, Servicio, Cita, Suscripcion, BarberiaModoPago, BarberiaTipoDeposito, HorarioSemanal, TurnoHorario } from '@/lib/types/database'

type DetalleBarberia = {
  barberia:    Barberia
  barberos:    Barbero[]
  servicios:   Servicio[]
  citas:       (Cita & { barbero?: { nombre: string } | null; servicio?: { nombre: string } | null; cliente?: { nombre: string | null; telefono: string } | null })[]
  suscripcion: Suscripcion | null
}

const ESTADO_COLOR: Record<string, string> = {
  activa: '#34d399', trial: '#fbbf24', pausada: '#94a3b8', cancelada: '#f87171',
}

const DIAS_ES: (keyof HorarioSemanal)[] = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo']
const DIAS_LABEL: Record<string, string> = {
  lunes: 'Lunes', martes: 'Martes', miercoles: 'Miércoles', jueves: 'Jueves',
  viernes: 'Viernes', sabado: 'Sábado', domingo: 'Domingo',
}

const ESTADO_CITA_COLOR: Record<string, string> = {
  confirmada: '#34d399', pendiente: '#fbbf24', cancelada: '#f87171',
  completada: '#60a5fa', no_presentado: '#94a3b8',
}

// ── Diálogo: editar información de la barbería ────────────────────────────────
function DialogEditarBarberia({
  open, onClose, barberia, onGuardado,
}: {
  open: boolean; onClose: () => void; barberia: Barberia; onGuardado: () => void
}) {
  const [nombre,       setNombre]     = useState(barberia.nombre)
  const [whatsapp,     setWhatsapp]   = useState(barberia.numero_whatsapp)
  const [plan,         setPlan]       = useState(barberia.plan)
  const [modoPago,     setModoPago]   = useState<BarberiaModoPago>(barberia.modo_pago)
  const [tipoDeposito, setTipo]       = useState<BarberiaTipoDeposito | ''>(barberia.tipo_deposito ?? '')
  const [montoDeposito,setMonto]      = useState(String(barberia.monto_deposito ?? ''))
  const [guardando,    setGuardando]  = useState(false)

  useEffect(() => {
    setNombre(barberia.nombre)
    setWhatsapp(barberia.numero_whatsapp)
    setPlan(barberia.plan)
    setModoPago(barberia.modo_pago)
    setTipo(barberia.tipo_deposito ?? '')
    setMonto(String(barberia.monto_deposito ?? ''))
  }, [barberia])

  async function guardar() {
    setGuardando(true)
    await fetch(`/api/dashboard/barberias/${barberia.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre:         nombre.trim(),
        numero_whatsapp: whatsapp.trim(),
        plan,
        modo_pago:      modoPago,
        tipo_deposito:  tipoDeposito || null,
        monto_deposito: montoDeposito ? parseFloat(montoDeposito) : null,
      }),
    })
    setGuardando(false)
    onGuardado()
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="dialog-dark">
        <DialogHeader>
          <DialogTitle className="dialog-title">Editar barbería</DialogTitle>
        </DialogHeader>
        <div className="dialog-field">
          <Label className="dialog-label">Nombre</Label>
          <Input value={nombre} onChange={e => setNombre(e.target.value)} className="input-dark" />
        </div>
        <div className="dialog-field">
          <Label className="dialog-label">WhatsApp</Label>
          <Input value={whatsapp} onChange={e => setWhatsapp(e.target.value)} className="input-dark" />
        </div>
        <div className="dialog-field">
          <Label className="dialog-label">Plan</Label>
          <Select value={plan} onValueChange={v => setPlan(v as 'starter' | 'pro' | 'scale')}>
            <SelectTrigger className="input-dark" style={{ height: 38 }}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent style={{ background: '#0d0d14', border: '1px solid rgba(255,255,255,0.1)', color: '#fdfcf9' }}>
              <SelectItem value="starter">Starter</SelectItem>
              <SelectItem value="pro">Pro</SelectItem>
              <SelectItem value="scale">Scale</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="dialog-field">
          <Label className="dialog-label">Modo de pago</Label>
          <Select value={modoPago} onValueChange={v => setModoPago(v as BarberiaModoPago)}>
            <SelectTrigger className="input-dark" style={{ height: 38 }}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent style={{ background: '#0d0d14', border: '1px solid rgba(255,255,255,0.1)', color: '#fdfcf9' }}>
              <SelectItem value="ninguno">Sin pago online</SelectItem>
              <SelectItem value="senal">Señal</SelectItem>
              <SelectItem value="completo">Pago completo</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {modoPago !== 'ninguno' && (
          <div className="dialog-row">
            <div className="dialog-field">
              <Label className="dialog-label">Tipo depósito</Label>
              <Select value={tipoDeposito} onValueChange={v => setTipo(v as BarberiaTipoDeposito)}>
                <SelectTrigger className="input-dark" style={{ height: 38 }}>
                  <SelectValue placeholder="Tipo" />
                </SelectTrigger>
                <SelectContent style={{ background: '#0d0d14', border: '1px solid rgba(255,255,255,0.1)', color: '#fdfcf9' }}>
                  <SelectItem value="fijo">Fijo (€)</SelectItem>
                  <SelectItem value="porcentaje">Porcentaje (%)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="dialog-field">
              <Label className="dialog-label">Monto</Label>
              <Input value={montoDeposito} onChange={e => setMonto(e.target.value)} className="input-dark" type="number" min="0" />
            </div>
          </div>
        )}
        <DialogFooter>
          <Button variant="ghost" onClick={onClose} className="btn-ghost">Cancelar</Button>
          <Button onClick={guardar} disabled={guardando} className="btn-gold">
            {guardando ? 'Guardando…' : 'Guardar cambios'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ── Diálogo: añadir/editar barbero con horario ────────────────────────────────
function DialogBarbero({
  open, onClose, barberiaId, barbero, onGuardado,
}: {
  open: boolean; onClose: () => void; barberiaId: string
  barbero?: Barbero | null; onGuardado: () => void
}) {
  const esEdicion = !!barbero

  const [nombre,    setNombre]   = useState(barbero?.nombre   ?? '')
  const [telefono,  setTelefono] = useState(barbero?.telefono ?? '')
  const [horario,   setHorario]  = useState<HorarioSemanal>(barbero?.horario ?? {})
  const [guardando, setGuardando] = useState(false)

  // Re-inicializar al abrir
  useEffect(() => {
    setNombre(barbero?.nombre ?? '')
    setTelefono(barbero?.telefono ?? '')
    setHorario(barbero?.horario ?? {})
  }, [barbero, open])

  function toggleDia(dia: keyof HorarioSemanal) {
    setHorario(prev => {
      const activo = !!prev[dia]
      if (activo) {
        const { [dia]: _, ...rest } = prev
        return rest
      }
      return { ...prev, [dia]: { inicio: '09:00', fin: '18:00' } }
    })
  }

  function actualizarTurno(dia: keyof HorarioSemanal, campo: 'inicio' | 'fin', valor: string) {
    setHorario(prev => ({
      ...prev,
      [dia]: { ...(prev[dia] as TurnoHorario ?? { inicio: '09:00', fin: '18:00' }), [campo]: valor },
    }))
  }

  async function guardar() {
    if (!nombre.trim()) return
    setGuardando(true)
    const method = esEdicion ? 'PATCH' : 'POST'
    const url    = esEdicion ? `/api/dashboard/barberos?id=${barbero!.id}` : '/api/dashboard/barberos'
    const body   = esEdicion
      ? { nombre, telefono: telefono.trim() || null, horario }
      : { barberia_id: barberiaId, nombre, telefono: telefono.trim() || null, horario }

    await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    setGuardando(false)
    onGuardado()
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="dialog-dark" style={{ maxWidth: 520 }}>
        <DialogHeader>
          <DialogTitle className="dialog-title">
            {esEdicion ? 'Editar barbero' : 'Nuevo barbero'}
          </DialogTitle>
        </DialogHeader>

        <div className="dialog-field">
          <Label className="dialog-label">Nombre</Label>
          <Input
            value={nombre}
            onChange={e => setNombre(e.target.value)}
            className="input-dark"
            placeholder="Nombre del barbero"
          />
        </div>

        <div className="dialog-field">
          <Label className="dialog-label">WhatsApp (opcional)</Label>
          <Input
            value={telefono}
            onChange={e => setTelefono(e.target.value)}
            className="input-dark"
            placeholder="+34600123456"
            type="tel"
          />
          <span style={{ fontSize: 11, color: 'rgba(253,252,249,0.3)', marginTop: 2 }}>
            Para recibir notificaciones de reservas y consultar citas por WhatsApp
          </span>
        </div>

        {/* Horario por día */}
        <div className="horario-section">
          <Label className="dialog-label" style={{ marginBottom: 10, display: 'block' }}>
            Horario semanal
          </Label>
          <div className="horario-lista">
            {DIAS_ES.map(dia => {
              const turno  = horario[dia] as TurnoHorario | undefined
              const activo = !!turno
              return (
                <div key={dia} className={`horario-dia ${activo ? 'horario-dia--activo' : ''}`}>
                  <div className="horario-dia-header">
                    <Switch
                      checked={activo}
                      onCheckedChange={() => toggleDia(dia)}
                      className="switch-gold"
                    />
                    <span className="horario-dia-nombre">{DIAS_LABEL[dia]}</span>
                    {!activo && <span className="horario-libre">Libre</span>}
                  </div>
                  {activo && turno && (
                    <div className="horario-horas">
                      <div className="horario-hora-field">
                        <span className="horario-hora-label">Inicio</span>
                        <input
                          type="time"
                          value={(turno as { inicio: string; fin: string }).inicio}
                          onChange={e => actualizarTurno(dia, 'inicio', e.target.value)}
                          className="input-time"
                        />
                      </div>
                      <span className="horario-sep">–</span>
                      <div className="horario-hora-field">
                        <span className="horario-hora-label">Fin</span>
                        <input
                          type="time"
                          value={(turno as { inicio: string; fin: string }).fin}
                          onChange={e => actualizarTurno(dia, 'fin', e.target.value)}
                          className="input-time"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose} className="btn-ghost">Cancelar</Button>
          <Button onClick={guardar} disabled={guardando} className="btn-gold">
            {guardando ? 'Guardando…' : 'Guardar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ── Diálogo: añadir/editar servicio ──────────────────────────────────────────
function DialogServicio({
  open, onClose, barberiaId, servicio, onGuardado,
}: {
  open: boolean; onClose: () => void; barberiaId: string
  servicio?: Servicio | null; onGuardado: () => void
}) {
  const esEdicion = !!servicio
  const [nombre,   setNombre]   = useState(servicio?.nombre       ?? '')
  const [precio,   setPrecio]   = useState(String(servicio?.precio ?? ''))
  const [duracion, setDuracion] = useState(String(servicio?.duracion_min ?? '30'))
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    setNombre(servicio?.nombre ?? '')
    setPrecio(String(servicio?.precio ?? ''))
    setDuracion(String(servicio?.duracion_min ?? '30'))
  }, [servicio])

  async function guardar() {
    if (!nombre.trim()) return
    setGuardando(true)
    const body = {
      nombre,
      precio:       parseFloat(precio)  || 0,
      duracion_min: parseInt(duracion)  || 30,
      ...(!esEdicion && { barberia_id: barberiaId }),
    }
    const method = esEdicion ? 'PATCH' : 'POST'
    const url    = esEdicion ? `/api/dashboard/servicios?id=${servicio!.id}` : '/api/dashboard/servicios'
    await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    setGuardando(false)
    onGuardado()
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="dialog-dark">
        <DialogHeader>
          <DialogTitle className="dialog-title">
            {esEdicion ? 'Editar servicio' : 'Nuevo servicio'}
          </DialogTitle>
        </DialogHeader>
        <div className="dialog-field">
          <Label className="dialog-label">Nombre</Label>
          <Input value={nombre} onChange={e => setNombre(e.target.value)} className="input-dark" placeholder="Ej: Corte de pelo" />
        </div>
        <div className="dialog-row">
          <div className="dialog-field">
            <Label className="dialog-label">Precio (€)</Label>
            <Input value={precio} onChange={e => setPrecio(e.target.value)} className="input-dark" type="number" min="0" placeholder="0" />
          </div>
          <div className="dialog-field">
            <Label className="dialog-label">Duración (min)</Label>
            <Input value={duracion} onChange={e => setDuracion(e.target.value)} className="input-dark" type="number" min="5" placeholder="30" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose} className="btn-ghost">Cancelar</Button>
          <Button onClick={guardar} disabled={guardando} className="btn-gold">
            {guardando ? 'Guardando…' : 'Guardar'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ── Página principal ──────────────────────────────────────────────────────────
export default function DetalleBarberia() {
  const { id } = useParams<{ id: string }>()
  const router  = useRouter()
  const [datos, setDatos]         = useState<DetalleBarberia | null>(null)
  const [cargando, setCargando]   = useState(true)
  const [isPending, startTransition] = useTransition()

  // Filtro de citas dentro de la pestaña
  const [filtroCitas, setFiltroCitas] = useState('')

  // Estado de diálogos
  const [dialogEditar,  setDialogEditar]  = useState(false)
  const [dialogBarbero, setDialogBarbero] = useState<{ open: boolean; barbero?: Barbero | null }>({ open: false })
  const [dialogServicio,setDialogServicio]= useState<{ open: boolean; servicio?: Servicio | null }>({ open: false })

  async function cargar() {
    setCargando(true)
    const res = await fetch(`/api/dashboard/barberias/${id}`)
    if (res.ok) setDatos(await res.json())
    setCargando(false)
  }

  useEffect(() => { cargar() }, [id])

  async function eliminarBarbero(bid: string) {
    if (!confirm('¿Eliminar este barbero? Esta acción no se puede deshacer.')) return
    await fetch(`/api/dashboard/barberos?id=${bid}`, { method: 'DELETE' })
    cargar()
  }

  async function eliminarServicio(sid: string) {
    if (!confirm('¿Eliminar este servicio? Esta acción no se puede deshacer.')) return
    await fetch(`/api/dashboard/servicios?id=${sid}`, { method: 'DELETE' })
    cargar()
  }

  async function alternarEstado() {
    startTransition(async () => {
      await fetch(`/api/dashboard/barberias/${id}/activar`, { method: 'POST' })
      cargar()
    })
  }

  async function cancelarCita(citaId: string) {
    if (!confirm('¿Cancelar esta cita?')) return
    await fetch(`/api/dashboard/citas?id=${citaId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ estado: 'cancelada' }),
    })
    cargar()
  }

  if (cargando) {
    return (
      <div>
        <Skeleton className="h-8 w-48 mb-6 bg-white/5" />
        <Skeleton className="h-64 w-full bg-white/5" />
      </div>
    )
  }

  if (!datos) {
    return <p style={{ color: '#f87171', fontSize: 13 }}>No se encontró la barbería.</p>
  }

  const { barberia, barberos, servicios, citas, suscripcion } = datos
  const estadoColor = ESTADO_COLOR[barberia.estado_suscripcion] ?? '#94a3b8'

  // Filtrar citas por estado
  const citasFiltradas = filtroCitas
    ? citas.filter(c => c.estado === filtroCitas)
    : citas

  return (
    <div>
      {/* Cabecera */}
      <div className="detalle-header">
        <button className="btn-back" onClick={() => router.back()}>
          <ArrowLeft size={15} /> Volver
        </button>
        <div className="detalle-title-row">
          <div>
            <h1 className="dash-title">{barberia.nombre}</h1>
            <div className="detalle-meta">
              <span className="status-dot" style={{ background: estadoColor }} />
              <span style={{ color: estadoColor, fontSize: 12, fontWeight: 500 }}>
                {barberia.estado_suscripcion}
              </span>
              <span className="meta-sep">·</span>
              <span className="meta-text">Plan {barberia.plan}</span>
              <span className="meta-sep">·</span>
              <Phone size={11} style={{ display:'inline', verticalAlign:'middle', marginRight:3 }} />
              <span className="meta-text">{barberia.numero_whatsapp}</span>
            </div>
          </div>
          <Button
            onClick={alternarEstado}
            disabled={isPending}
            className={barberia.esta_activo ? 'btn-pause' : 'btn-activate'}
            size="sm"
          >
            {barberia.esta_activo
              ? <><PowerOff size={13} className="mr-1.5" />Pausar</>
              : <><Power size={13} className="mr-1.5" />Activar</>}
          </Button>
        </div>
      </div>

      {/* Pestañas */}
      <Tabs defaultValue="barberos" className="tabs-dark">
        <TabsList className="tabs-list">
          <TabsTrigger value="info">Info</TabsTrigger>
          <TabsTrigger value="barberos">Barberos ({barberos.length})</TabsTrigger>
          <TabsTrigger value="servicios">Servicios ({servicios.length})</TabsTrigger>
          <TabsTrigger value="citas">Citas ({citas.length})</TabsTrigger>
          <TabsTrigger value="suscripcion">Suscripción</TabsTrigger>
        </TabsList>

        {/* ── Info general ── */}
        <TabsContent value="info">
          <div className="tab-section-header" style={{ marginTop: 16 }}>
            <h3 className="section-title">Información general</h3>
            <Button className="btn-gold" size="sm" onClick={() => setDialogEditar(true)}>
              <Pencil size={13} className="mr-1.5" /> Editar
            </Button>
          </div>
          <div className="info-grid">
            {([
              ['Nombre',        barberia.nombre],
              ['Slug',          `/${barberia.slug}`],
              ['WhatsApp',      barberia.numero_whatsapp],
              ['Plan',          barberia.plan],
              ['Estado',        barberia.estado_suscripcion],
              ['Modo de pago',  barberia.modo_pago],
              ['Tipo depósito', barberia.tipo_deposito ?? '—'],
              ['Monto depósito',barberia.monto_deposito ? `${barberia.monto_deposito} €` : '—'],
              ['Alta',          new Date(barberia.creado_en).toLocaleDateString('es-ES', { day:'2-digit', month:'long', year:'numeric' })],
            ] as [string, string][]).map(([clave, valor]) => (
              <div key={clave} className="info-row">
                <span className="info-key">{clave}</span>
                <span className="info-val">{valor}</span>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* ── Barberos ── */}
        <TabsContent value="barberos">
          <div className="tab-section-header">
            <h3 className="section-title">Barberos</h3>
            <Button className="btn-gold" size="sm" onClick={() => setDialogBarbero({ open: true, barbero: null })}>
              <Plus size={13} className="mr-1.5" /> Añadir
            </Button>
          </div>
          <div className="items-list">
            {barberos.length === 0
              ? <p className="empty-text">No hay barberos registrados.</p>
              : barberos.map(b => {
                  const diasActivos = DIAS_ES.filter(d => (b.horario as Record<string,unknown>)?.[d])
                  return (
                    <div key={b.id} className="item-row">
                      <div className="item-avatar">{b.nombre[0]?.toUpperCase()}</div>
                      <div className="item-info">
                        <span className="item-name">{b.nombre}</span>
                        <span className="item-sub">
                          {diasActivos.length > 0
                            ? diasActivos.map(d => DIAS_LABEL[d]).join(', ')
                            : 'Sin horario configurado'}
                          {b.telefono && <> · 📱 {b.telefono}</>}
                        </span>
                      </div>
                      <div className="item-actions">
                        <Button
                          variant="ghost" size="sm" className="action-btn"
                          onClick={() => setDialogBarbero({ open: true, barbero: b })}
                        >
                          <Pencil size={13} />
                        </Button>
                        <Button
                          variant="ghost" size="sm" className="action-btn action-btn--danger"
                          onClick={() => eliminarBarbero(b.id)}
                        >
                          <Trash2 size={13} />
                        </Button>
                      </div>
                    </div>
                  )
                })}
          </div>
        </TabsContent>

        {/* ── Servicios ── */}
        <TabsContent value="servicios">
          <div className="tab-section-header">
            <h3 className="section-title">Servicios</h3>
            <Button className="btn-gold" size="sm" onClick={() => setDialogServicio({ open: true, servicio: null })}>
              <Plus size={13} className="mr-1.5" /> Añadir
            </Button>
          </div>
          <div className="items-list">
            {servicios.length === 0
              ? <p className="empty-text">No hay servicios registrados.</p>
              : servicios.map(s => (
                  <div key={s.id} className="item-row">
                    <div className="item-info" style={{ flex: 1 }}>
                      <span className="item-name">{s.nombre}</span>
                      <span className="item-sub">{s.duracion_min} min</span>
                    </div>
                    <span className="servicio-precio">{s.precio} €</span>
                    <div className="item-actions">
                      <Button
                        variant="ghost" size="sm" className="action-btn"
                        onClick={() => setDialogServicio({ open: true, servicio: s })}
                      >
                        <Pencil size={13} />
                      </Button>
                      <Button
                        variant="ghost" size="sm" className="action-btn action-btn--danger"
                        onClick={() => eliminarServicio(s.id)}
                      >
                        <Trash2 size={13} />
                      </Button>
                    </div>
                  </div>
                ))}
          </div>
        </TabsContent>

        {/* ── Citas ── */}
        <TabsContent value="citas">
          <div className="tab-section-header">
            <h3 className="section-title">Citas ({citasFiltradas.length})</h3>
            <select
              value={filtroCitas}
              onChange={e => setFiltroCitas(e.target.value)}
              className="filtro-estado-select"
            >
              <option value="">Todos los estados</option>
              <option value="confirmada">Confirmada</option>
              <option value="pendiente">Pendiente</option>
              <option value="cancelada">Cancelada</option>
              <option value="completada">Completada</option>
              <option value="no_presentado">No presentado</option>
            </select>
          </div>
          <div className="table-wrapper">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Servicio</th>
                  <th>Barbero</th>
                  <th>Fecha</th>
                  <th>Estado</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {citasFiltradas.length === 0
                  ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign:'center', padding:32, color:'rgba(253,252,249,0.3)', fontSize:13 }}>
                        Sin citas para mostrar.
                      </td>
                    </tr>
                  )
                  : citasFiltradas.map(c => (
                    <tr key={c.id}>
                      <td>{c.cliente?.nombre ?? c.cliente?.telefono ?? '—'}</td>
                      <td>{c.servicio?.nombre ?? '—'}</td>
                      <td>{c.barbero?.nombre ?? '—'}</td>
                      <td className="cell-date">
                        {new Date(c.inicia_en).toLocaleDateString('es-ES', {
                          day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit',
                          timeZone: 'Europe/Madrid',
                        })}
                      </td>
                      <td>
                        <span
                          className="estado-badge"
                          style={{
                            color:      ESTADO_CITA_COLOR[c.estado] ?? '#94a3b8',
                            background: `${ESTADO_CITA_COLOR[c.estado] ?? '#94a3b8'}1a`,
                          }}
                        >
                          {c.estado}
                        </span>
                      </td>
                      <td>
                        {(c.estado === 'confirmada' || c.estado === 'pendiente') && (
                          <button className="btn-cancelar-cita" onClick={() => cancelarCita(c.id)}>
                            Cancelar
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        {/* ── Suscripción ── */}
        <TabsContent value="suscripcion">
          <h3 className="section-title" style={{ marginBottom: 16, marginTop: 16 }}>Suscripción Stripe</h3>
          {suscripcion ? (
            <div className="info-grid">
              {([
                ['ID Stripe',     suscripcion.stripe_subscription_id],
                ['Plan',          suscripcion.plan],
                ['Estado',        suscripcion.estado],
                ['Próximo cobro', new Date(suscripcion.periodo_actual_fin).toLocaleDateString('es-ES', { day:'2-digit', month:'long', year:'numeric' })],
                ['Alta',          new Date(suscripcion.creado_en).toLocaleDateString('es-ES', { day:'2-digit', month:'long', year:'numeric' })],
              ] as [string, string][]).map(([k, v]) => (
                <div key={k} className="info-row">
                  <span className="info-key">{k}</span>
                  <span className="info-val">{v}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state-box">
              <CreditCard size={24} style={{ color:'rgba(253,252,249,0.2)', marginBottom:8 }} />
              <p>No hay suscripción activa en Stripe.</p>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Diálogos */}
      <DialogEditarBarberia
        open={dialogEditar}
        onClose={() => setDialogEditar(false)}
        barberia={barberia}
        onGuardado={cargar}
      />
      <DialogBarbero
        open={dialogBarbero.open}
        onClose={() => setDialogBarbero({ open: false })}
        barberiaId={id}
        barbero={dialogBarbero.barbero}
        onGuardado={cargar}
      />
      <DialogServicio
        open={dialogServicio.open}
        onClose={() => setDialogServicio({ open: false })}
        barberiaId={id}
        servicio={dialogServicio.servicio}
        onGuardado={cargar}
      />

      <style>{`
        /* Cabecera */
        .detalle-header { margin-bottom:24px; }
        .btn-back { display:inline-flex; align-items:center; gap:6px; font-size:12.5px; color:rgba(253,252,249,0.4); background:none; border:none; cursor:pointer; padding:0; margin-bottom:16px; transition:color 0.15s; }
        .btn-back:hover { color:#dbb765; }
        .detalle-title-row { display:flex; align-items:flex-start; justify-content:space-between; }
        .dash-title { font-family:var(--font-fraunces,serif); font-size:26px; font-weight:600; color:#fdfcf9; margin:0 0 8px; }
        .detalle-meta { display:flex; align-items:center; gap:8px; font-size:12.5px; color:rgba(253,252,249,0.45); }
        .meta-sep { color:rgba(253,252,249,0.2); }
        .meta-text { color:rgba(253,252,249,0.5); }
        .status-dot { display:inline-block; width:6px; height:6px; border-radius:50%; }

        /* Botones */
        .btn-gold { background:linear-gradient(135deg,#dbb765,#f2d999); color:#060609 !important; font-weight:600; font-size:12.5px; border:none; border-radius:8px; }
        .btn-gold:hover { opacity:0.9; }
        .btn-pause { background:rgba(248,113,113,0.15); color:#f87171; border:1px solid rgba(248,113,113,0.3); font-size:12.5px; font-weight:500; border-radius:8px; }
        .btn-pause:hover { background:rgba(248,113,113,0.25); }
        .btn-activate { background:rgba(52,211,153,0.15); color:#34d399; border:1px solid rgba(52,211,153,0.3); font-size:12.5px; font-weight:500; border-radius:8px; }
        .btn-activate:hover { background:rgba(52,211,153,0.25); }
        .btn-ghost { color:rgba(253,252,249,0.5); font-size:13px; }
        .btn-cancelar-cita { height:26px; padding:0 10px; background:rgba(248,113,113,0.1); border:1px solid rgba(248,113,113,0.25); color:#f87171; border-radius:6px; font-size:11.5px; cursor:pointer; transition:background 0.15s; }
        .btn-cancelar-cita:hover { background:rgba(248,113,113,0.2); }

        /* Tabs */
        .tabs-dark { margin-top:8px; }
        .tabs-list { background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.07); border-radius:10px; padding:4px; height:auto; }
        .tabs-list [data-state="active"] { background:rgba(219,183,101,0.1); color:#dbb765; border-radius:7px; }
        .tabs-list button { color:rgba(253,252,249,0.45); font-size:13px; font-weight:500; padding:7px 14px; border-radius:7px; transition:color 0.15s; }
        .tabs-list button:hover:not([data-state="active"]) { color:rgba(253,252,249,0.7); }

        /* Info */
        .info-grid { display:grid; gap:1px; background:rgba(255,255,255,0.07); border-radius:12px; overflow:hidden; margin-top:16px; }
        .info-row { display:flex; align-items:center; padding:12px 16px; background:#0a0a12; }
        .info-key { font-size:12px; color:rgba(253,252,249,0.4); width:160px; flex-shrink:0; }
        .info-val { font-size:13px; color:#fdfcf9; font-weight:500; }

        /* Items lista */
        .tab-section-header { display:flex; align-items:center; justify-content:space-between; margin:16px 0 12px; gap:12px; }
        .section-title { font-family:var(--font-fraunces,serif); font-size:16px; font-weight:600; color:#fdfcf9; margin:0; }
        .items-list { display:flex; flex-direction:column; gap:8px; }
        .item-row { display:flex; align-items:center; gap:12px; background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.07); border-radius:10px; padding:12px 14px; }
        .item-avatar { width:36px; height:36px; border-radius:50%; background:rgba(219,183,101,0.15); color:#dbb765; display:flex; align-items:center; justify-content:center; font-size:14px; font-weight:700; flex-shrink:0; }
        .item-info { flex:1; min-width:0; }
        .item-name { display:block; font-size:13.5px; font-weight:500; color:#fdfcf9; }
        .item-sub { display:block; font-size:11.5px; color:rgba(253,252,249,0.35); margin-top:2px; text-transform:capitalize; }
        .item-actions { display:flex; gap:4px; flex-shrink:0; }
        .action-btn { width:28px; height:28px; color:rgba(253,252,249,0.4); border-radius:6px; }
        .action-btn:hover { color:#dbb765; background:rgba(219,183,101,0.1); }
        .action-btn--danger:hover { color:#f87171 !important; background:rgba(248,113,113,0.1) !important; }
        .servicio-precio { font-size:14px; font-weight:600; color:#dbb765; font-family:var(--font-fraunces,serif); flex-shrink:0; }
        .empty-text { font-size:13px; color:rgba(253,252,249,0.3); }

        /* Tabla citas */
        .filtro-estado-select { height:32px; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.1); color:#fdfcf9; font-size:12.5px; border-radius:7px; padding:0 8px; outline:none; cursor:pointer; }
        .table-wrapper { background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.07); border-radius:14px; overflow:hidden; }
        .dash-table { width:100%; border-collapse:collapse; font-size:13px; }
        .dash-table thead tr { border-bottom:1px solid rgba(255,255,255,0.07); }
        .dash-table th { padding:11px 14px; text-align:left; font-size:11px; font-weight:600; color:rgba(253,252,249,0.35); text-transform:uppercase; letter-spacing:0.07em; }
        .dash-table td { padding:10px 14px; color:rgba(253,252,249,0.75); border-bottom:1px solid rgba(255,255,255,0.04); vertical-align:middle; }
        .dash-table tbody tr:last-child td { border-bottom:none; }
        .dash-table tbody tr:hover td { background:rgba(255,255,255,0.02); }
        .cell-date { font-size:12px; color:rgba(253,252,249,0.5); white-space:nowrap; }
        .estado-badge { display:inline-flex; padding:3px 8px; border-radius:6px; font-size:11.5px; font-weight:600; }

        /* Suscripción vacía */
        .empty-state-box { display:flex; flex-direction:column; align-items:center; padding:48px; background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.07); border-radius:14px; color:rgba(253,252,249,0.3); font-size:13px; margin-top:16px; }

        /* Diálogos */
        .dialog-dark { background:#0d0d14 !important; border:1px solid rgba(255,255,255,0.1) !important; color:#fdfcf9 !important; }
        .dialog-title { color:#fdfcf9; font-family:var(--font-fraunces,serif); font-size:18px; }
        .dialog-field { display:flex; flex-direction:column; gap:6px; margin-bottom:16px; }
        .dialog-row { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
        .dialog-label { font-size:12px; color:rgba(253,252,249,0.5); font-weight:500; }
        .input-dark { background:rgba(255,255,255,0.04) !important; border:1px solid rgba(255,255,255,0.1) !important; color:#fdfcf9 !important; border-radius:8px; font-size:13px; }
        .input-dark::placeholder { color:rgba(253,252,249,0.25) !important; }
        .input-dark:focus { border-color:rgba(219,183,101,0.4) !important; outline:none !important; box-shadow:0 0 0 2px rgba(219,183,101,0.1) !important; }

        /* Horario */
        .horario-section { margin-bottom:16px; }
        .horario-lista { display:flex; flex-direction:column; gap:6px; max-height:280px; overflow-y:auto; padding-right:2px; }
        .horario-dia { background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.07); border-radius:9px; padding:10px 12px; transition:border-color 0.15s; }
        .horario-dia--activo { border-color:rgba(219,183,101,0.2); background:rgba(219,183,101,0.04); }
        .horario-dia-header { display:flex; align-items:center; gap:10px; }
        .horario-dia-nombre { font-size:13px; font-weight:500; color:#fdfcf9; flex:1; }
        .horario-libre { font-size:11px; color:rgba(253,252,249,0.3); }
        .horario-horas { display:flex; align-items:center; gap:10px; margin-top:10px; padding-top:10px; border-top:1px solid rgba(255,255,255,0.06); }
        .horario-hora-field { display:flex; align-items:center; gap:8px; }
        .horario-hora-label { font-size:11px; color:rgba(253,252,249,0.4); width:32px; }
        .horario-sep { color:rgba(253,252,249,0.3); font-size:13px; }
        .input-time { height:32px; background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.1); color:#fdfcf9; font-size:13px; border-radius:7px; padding:0 8px; outline:none; }
        .input-time:focus { border-color:rgba(219,183,101,0.4); }
        .input-time::-webkit-calendar-picker-indicator { filter:invert(0.6); cursor:pointer; }
        .switch-gold [data-state="checked"] { background:#dbb765 !important; }
      `}</style>
    </div>
  )
}
