'use client'

import { useEffect, useState, useTransition } from 'react'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import type { Barberia } from '@/lib/types/database'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AlertTriangle, ExternalLink, Power, PowerOff, Plus, Zap } from 'lucide-react'

// Genera un slug URL-friendly a partir del nombre
function generarSlug(nombre: string) {
  return nombre.toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function DialogNuevaBarberia({ open, onClose, onCreada }: {
  open: boolean; onClose: () => void; onCreada: () => void
}) {
  const [nombre, setNombre]       = useState('')
  const [whatsapp, setWhatsapp]   = useState('')
  const [plan, setPlan]           = useState<'starter' | 'pro' | 'scale'>('starter')
  const [guardando, setGuardando] = useState(false)

  const slug = generarSlug(nombre)

  async function crear() {
    if (!nombre.trim() || !whatsapp.trim()) return
    setGuardando(true)
    await fetch('/api/dashboard/barberias', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre:             nombre.trim(),
        slug:               slug || 'barberia',
        numero_whatsapp:    whatsapp.trim(),
        propietario_id:     '',
        stripe_customer_id: null,
        stripe_connect_id:  null,
        estado_suscripcion: 'trial',
        plan,
        modo_pago:          'ninguno',
        tipo_deposito:      null,
        monto_deposito:     null,
        esta_activo:        true,
      }),
    })
    setGuardando(false)
    setNombre(''); setWhatsapp(''); setPlan('starter')
    onCreada()
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="dialog-dark">
        <DialogHeader>
          <DialogTitle className="dialog-title">Nueva barbería</DialogTitle>
        </DialogHeader>
        <div className="dialog-field">
          <Label className="dialog-label">Nombre</Label>
          <Input value={nombre} onChange={e => setNombre(e.target.value)} className="input-dark" placeholder="Ej: Barbería El Rincón" />
          {slug && <span style={{ fontSize: 11, color: 'rgba(253,252,249,0.3)', marginTop: 4 }}>Slug: /{slug}</span>}
        </div>
        <div className="dialog-field">
          <Label className="dialog-label">WhatsApp</Label>
          <Input value={whatsapp} onChange={e => setWhatsapp(e.target.value)} className="input-dark" placeholder="+34600000000" />
        </div>
        <div className="dialog-field">
          <Label className="dialog-label">Plan</Label>
          <Select value={plan} onValueChange={v => setPlan(v as 'starter' | 'pro' | 'scale')}>
            <SelectTrigger className="filtro-select" style={{ width: '100%' }}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="select-dark">
              <SelectItem value="starter">Starter — 49 €/mes</SelectItem>
              <SelectItem value="pro">Pro — 99 €/mes</SelectItem>
              <SelectItem value="scale">Scale — 199 €/mes</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose} className="btn-ghost">Cancelar</Button>
          <Button onClick={crear} disabled={guardando || !nombre.trim() || !whatsapp.trim()} className="btn-gold">
            {guardando ? 'Creando…' : 'Crear barbería'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

const ESTADO_BADGE: Record<string, { label: string; color: string }> = {
  activa:    { label: 'Activa',    color: '#34d399' },
  trial:     { label: 'Trial',     color: '#fbbf24' },
  pausada:   { label: 'Pausada',   color: '#94a3b8' },
  cancelada: { label: 'Cancelada', color: '#f87171' },
}

const PLAN_BADGE: Record<string, { label: string; color: string }> = {
  starter: { label: 'Starter', color: '#60a5fa' },
  pro:     { label: 'Pro',     color: '#dbb765' },
  scale:   { label: 'Scale',   color: '#a78bfa' },
}

export default function BarberiasPage() {
  const [barberias, setBarberias]           = useState<Barberia[]>([])
  const [cargando, setCargando]             = useState(true)
  const [filtroEstado, setFiltroEstado]     = useState('todos')
  const [filtroPlan, setFiltroPlan]         = useState('todos')
  const [isPending, startTransition]        = useTransition()
  const [dialogNueva, setDialogNueva]       = useState(false)
  const [pendientesCount, setPendientesCount] = useState(0)

  async function cargarPendientesCount() {
    const res = await fetch('/api/dashboard/barberias')
    if (res.ok) {
      const data: Barberia[] = await res.json()
      setPendientesCount(data.filter(b => !b.esta_activo).length)
    }
  }

  async function cargarBarberias() {
    setCargando(true)
    const params = new URLSearchParams()
    // 'pendiente' es un filtro virtual: trae todo y filtra client-side por esta_activo=false
    if (filtroEstado !== 'todos' && filtroEstado !== 'pendiente') params.set('estado', filtroEstado)
    if (filtroPlan   !== 'todos') params.set('plan', filtroPlan)

    const res = await fetch(`/api/dashboard/barberias?${params}`)
    if (res.ok) {
      const data: Barberia[] = await res.json()
      setBarberias(filtroEstado === 'pendiente' ? data.filter(b => !b.esta_activo) : data)
    }
    setCargando(false)
  }

  useEffect(() => {
    cargarPendientesCount()
  }, [])

  useEffect(() => { cargarBarberias() }, [filtroEstado, filtroPlan])

  async function alternarEstado(id: string) {
    startTransition(async () => {
      await fetch(`/api/dashboard/barberias/${id}/activar`, { method: 'POST' })
      await Promise.all([cargarBarberias(), cargarPendientesCount()])
    })
  }

  return (
    <div>
      {/* Cabecera */}
      <div className="barberias-header">
        <div>
          <h1 className="dash-title">Barberías</h1>
          <p className="dash-subtitle">{barberias.length} registros encontrados</p>
        </div>
        <Button className="btn-gold" size="sm" onClick={() => setDialogNueva(true)}>
          <Plus size={14} className="mr-1.5" />
          Nueva barbería
        </Button>
      </div>

      {/* Banner: pendientes de activar */}
      {pendientesCount > 0 && (
        <div className="banner-pendientes" onClick={() => setFiltroEstado('pendiente')} role="button">
          <AlertTriangle size={15} style={{ flexShrink: 0 }} />
          <span>
            <strong>{pendientesCount} {pendientesCount === 1 ? 'barbería pendiente' : 'barberías pendientes'} de activar</strong>
            {' '}· Recibidas desde el onboarding. Haz clic para verlas.
          </span>
          {filtroEstado !== 'pendiente' && (
            <span className="banner-cta">Ver pendientes →</span>
          )}
        </div>
      )}

      {/* Filtros */}
      <div className="filtros-row">
        <Select value={filtroEstado} onValueChange={setFiltroEstado}>
          <SelectTrigger className="filtro-select">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent className="select-dark">
            <SelectItem value="todos">Todos los estados</SelectItem>
            <SelectItem value="pendiente">⚠ Pendientes de activar</SelectItem>
            <SelectItem value="activa">Activa</SelectItem>
            <SelectItem value="trial">Trial</SelectItem>
            <SelectItem value="pausada">Pausada</SelectItem>
            <SelectItem value="cancelada">Cancelada</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filtroPlan} onValueChange={setFiltroPlan}>
          <SelectTrigger className="filtro-select">
            <SelectValue placeholder="Plan" />
          </SelectTrigger>
          <SelectContent className="select-dark">
            <SelectItem value="todos">Todos los planes</SelectItem>
            <SelectItem value="starter">Starter</SelectItem>
            <SelectItem value="pro">Pro</SelectItem>
            <SelectItem value="scale">Scale</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Tabla */}
      <div className="table-wrapper">
        <table className="dash-table">
          <thead>
            <tr>
              <th>Barbería</th>
              <th>Estado</th>
              <th>Plan</th>
              <th>WhatsApp</th>
              <th>Alta</th>
              <th>Acciones</th>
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
              : barberias.map((b) => {
                  const estado = ESTADO_BADGE[b.estado_suscripcion] ?? { label: b.estado_suscripcion, color: '#94a3b8' }
                  const plan   = PLAN_BADGE[b.plan] ?? { label: b.plan, color: '#94a3b8' }
                  return (
                    <tr key={b.id}>
                      <td>
                        <span className="barberia-nombre">{b.nombre}</span>
                        <span className="barberia-slug">/{b.slug}</span>
                      </td>
                      <td>
                        <span className="status-dot" style={{ background: estado.color }} />
                        <span className="status-label">{estado.label}</span>
                      </td>
                      <td>
                        <span className="plan-badge" style={{ color: plan.color, borderColor: `${plan.color}30`, background: `${plan.color}10` }}>
                          {plan.label}
                        </span>
                      </td>
                      <td className="cell-mono">{b.numero_whatsapp}</td>
                      <td className="cell-date">
                        {new Date(b.creado_en).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </td>
                      <td>
                        <div className="actions-row">
                          <Link href={`/dashboard/barberias/${b.id}`}>
                            <Button variant="ghost" size="sm" className="action-btn" title="Ver detalle">
                              <ExternalLink size={14} />
                            </Button>
                          </Link>
                          {/* Botón naranja destacado para barberías sin activar */}
                          {!b.esta_activo ? (
                            <Button
                              size="sm"
                              className="btn-activar"
                              title="Activar barbería"
                              onClick={() => alternarEstado(b.id)}
                              disabled={isPending}
                            >
                              <Zap size={12} className="mr-1" />
                              Activar
                            </Button>
                          ) : (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="action-btn"
                              title="Pausar"
                              onClick={() => alternarEstado(b.id)}
                              disabled={isPending}
                            >
                              <PowerOff size={14} />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
          </tbody>
        </table>

        {!cargando && barberias.length === 0 && (
          <div className="empty-state">
            <p>No hay barberías con los filtros seleccionados.</p>
          </div>
        )}
      </div>

      <style>{`
        .barberias-header { display:flex; align-items:flex-start; justify-content:space-between; margin-bottom:24px; }
        .dash-title { font-family:var(--font-fraunces,serif); font-size:26px; font-weight:600; color:#fdfcf9; margin:0 0 4px; }
        .dash-subtitle { font-size:13px; color:rgba(253,252,249,0.4); margin:0; }

        .btn-gold { background:linear-gradient(135deg,#dbb765,#f2d999); color:#060609 !important; font-weight:600; font-size:13px; border:none; border-radius:8px; }
        .btn-gold:hover { opacity:0.9; }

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

        .barberia-nombre { color:#fdfcf9; font-weight:500; display:block; }
        .barberia-slug { color:rgba(253,252,249,0.3); font-size:11px; font-family:monospace; }

        .status-dot { display:inline-block; width:6px; height:6px; border-radius:50%; margin-right:7px; vertical-align:middle; }
        .status-label { vertical-align:middle; }

        .plan-badge { font-size:11px; font-weight:600; padding:2px 8px; border-radius:20px; border:1px solid; letter-spacing:0.04em; }

        .cell-mono { font-family:monospace; font-size:12px; }
        .cell-date { font-size:12px; color:rgba(253,252,249,0.5); }

        .actions-row { display:flex; gap:4px; }
        .action-btn { width:28px; height:28px; color:rgba(253,252,249,0.4); border-radius:6px; }
        .action-btn:hover { color:#dbb765; background:rgba(219,183,101,0.1); }

        .empty-state { padding:48px; text-align:center; color:rgba(253,252,249,0.3); font-size:13px; }

        .banner-pendientes { display:flex; align-items:center; gap:10px; background:rgba(251,146,60,0.08); border:1px solid rgba(251,146,60,0.3); border-radius:10px; padding:12px 16px; margin-bottom:16px; color:#fb923c; font-size:13px; cursor:pointer; transition:background 0.15s; }
        .banner-pendientes:hover { background:rgba(251,146,60,0.13); }
        .banner-cta { margin-left:auto; font-weight:700; white-space:nowrap; font-size:12px; }

        .btn-activar { background:linear-gradient(135deg,#f97316,#fb923c); color:#fff !important; font-weight:700; font-size:12px; border:none; border-radius:7px; height:28px; padding:0 10px; display:flex; align-items:center; }
        .btn-activar:hover { opacity:0.9; }
        .btn-activar:disabled { opacity:0.5; }

        .btn-ghost { color:rgba(253,252,249,0.5); font-size:13px; }
        .dialog-dark { background:#0d0d14 !important; border:1px solid rgba(255,255,255,0.1) !important; color:#fdfcf9 !important; }
        .dialog-title { color:#fdfcf9; font-family:var(--font-fraunces,serif); font-size:18px; }
        .dialog-field { display:flex; flex-direction:column; gap:6px; margin-bottom:16px; }
        .dialog-label { font-size:12px; color:rgba(253,252,249,0.5); font-weight:500; }
        .input-dark { background:rgba(255,255,255,0.04) !important; border:1px solid rgba(255,255,255,0.1) !important; color:#fdfcf9 !important; border-radius:8px; font-size:13px; }
        .input-dark::placeholder { color:rgba(253,252,249,0.25) !important; }
        .input-dark:focus { border-color:rgba(219,183,101,0.4) !important; outline:none !important; box-shadow:0 0 0 2px rgba(219,183,101,0.1) !important; }
      `}</style>

      <DialogNuevaBarberia
        open={dialogNueva}
        onClose={() => setDialogNueva(false)}
        onCreada={cargarBarberias}
      />
    </div>
  )
}
