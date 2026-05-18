import { fromZonedTime, toZonedTime } from 'date-fns-tz'
import { createAdminClient } from '@/lib/supabase/admin'
import { enviarWhatsApp } from '@/lib/twilio'
import { cancelarRecordatorios } from '@/lib/recordatorios/jobs'
import type { CitaCompleta, HorarioSemanal } from '@/lib/types/database'

const TZ = 'Europe/Madrid'

// ─────────────────────────────────────────────────────────────────────────────
// CONSULTAR DISPONIBILIDAD
// ─────────────────────────────────────────────────────────────────────────────

export async function consultarDisponibilidad(params: {
  barberiaId:  string
  barberoId:   string
  fecha:       Date
  duracionMin: number
}): Promise<Date[]> {
  const supabase = createAdminClient()
  const { barberiaId, barberoId, fecha, duracionMin } = params

  // Convertir la fecha recibida a hora Madrid para obtener el día correcto.
  // Sin esto, setHours(9,0,0,0) crearía las 9:00 UTC = 11:00 Madrid en verano,
  // lo que desfasaría todos los slots y haría fallar la comparación con las citas
  // guardadas correctamente en UTC.
  const fechaMadrid = toZonedTime(fecha, TZ)
  const anio = fechaMadrid.getFullYear()
  const mes  = fechaMadrid.getMonth()
  const dia  = fechaMadrid.getDate()

  console.log('[Disponibilidad] Fecha Madrid:', `${anio}-${mes+1}-${dia}`, '| barberoId:', barberoId)

  const { data: barbero, error } = await supabase
    .from('barberos')
    .select('horario')
    .eq('id', barberoId)
    .eq('barberia_id', barberiaId)
    .single()

  if (error || !barbero) return []

  const nombresDias: (keyof HorarioSemanal)[] = [
    'domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado',
  ]
  // getDay() sobre el objeto zoned da el día correcto en Madrid, no en UTC
  const diaNombre = nombresDias[fechaMadrid.getDay()]
  const turno = (barbero.horario as HorarioSemanal)[diaNombre]
  if (!turno) return []

  const [hIni, mIni] = turno.inicio.split(':').map(Number)
  const [hFin, mFin] = turno.fin.split(':').map(Number)

  // fromZonedTime convierte "9:00 Madrid" → UTC correcto (ej. 07:00Z en verano)
  const inicioJornada = fromZonedTime(new Date(anio, mes, dia, hIni, mIni,  0,   0), TZ)
  const finJornada    = fromZonedTime(new Date(anio, mes, dia, hFin, mFin,  0,   0), TZ)
  const inicioDia     = fromZonedTime(new Date(anio, mes, dia,    0,    0,  0,   0), TZ)
  const finDia        = fromZonedTime(new Date(anio, mes, dia,   23,   59, 59, 999), TZ)

  // Generar todos los slots posibles del día con espaciado = duracionMin
  const slots: Date[] = []
  const durMs = duracionMin * 60_000
  let cursor  = new Date(inicioJornada.getTime())

  while (cursor.getTime() + durMs <= finJornada.getTime()) {
    slots.push(new Date(cursor))
    cursor = new Date(cursor.getTime() + durMs)
  }

  // Citas existentes ese día que bloquean hueco (todas excepto canceladas)
  const { data: citasExistentes } = await supabase
    .from('citas')
    .select('inicia_en, servicios(duracion_min)')
    .eq('barbero_id', barberoId)
    .gte('inicia_en', inicioDia.toISOString())
    .lte('inicia_en',  finDia.toISOString())
    .in('estado', ['pendiente', 'confirmada'])

  type CitaRaw = { inicia_en: string; servicios: { duracion_min: number } | null }
  const ocupados = ((citasExistentes ?? []) as CitaRaw[]).map((c) => ({
    inicio: new Date(c.inicia_en).getTime(),
    fin:    new Date(c.inicia_en).getTime() + (c.servicios?.duracion_min ?? 30) * 60_000,
  }))

  console.log('[Disponibilidad] Slots generados:', slots.length, '| Citas ocupadas:', ocupados.length)

  // Un slot queda libre solo si no solapa con ninguna cita existente.
  // Solapamiento: el nuevo servicio [s, s+durMs) intersecta con [o.inicio, o.fin)
  return slots.filter((slot) => {
    const s = slot.getTime()
    const e = s + durMs
    return !ocupados.some((o) => s < o.fin && e > o.inicio)
  })
}

// ─────────────────────────────────────────────────────────────────────────────
// CREAR CITA
// ─────────────────────────────────────────────────────────────────────────────

export async function crearCita(params: {
  barberiaId:    string
  barberoId:     string
  servicioId:    string
  telefono:      string
  nombreCliente?: string
  iniciaEn:      Date
}): Promise<{ cita_id: string; cliente_id: string } | { error: string }> {
  const supabase = createAdminClient()
  const { barberiaId, barberoId, servicioId, telefono, nombreCliente, iniciaEn } = params

  const { data: cliente, error: errCliente } = await supabase
    .from('clientes')
    .upsert(
      { barberia_id: barberiaId, telefono, nombre: nombreCliente ?? null },
      { onConflict: 'barberia_id,telefono', ignoreDuplicates: false },
    )
    .select('id')
    .single()

  if (errCliente || !cliente) {
    return { error: 'No se pudo registrar al cliente' }
  }

  const expiraEn = new Date(Date.now() + 15 * 60_000)

  const { data: cita, error: errCita } = await supabase
    .from('citas')
    .insert({
      barberia_id:  barberiaId,
      barbero_id:   barberoId,
      servicio_id:  servicioId,
      cliente_id:   cliente.id,
      inicia_en:    iniciaEn.toISOString(),
      estado:       'confirmada',
      estado_pago:  'sin_pago',
      expira_en:    expiraEn.toISOString(),
    })
    .select('id')
    .single()

  if (errCita || !cita) {
    // Código 23505 = unique_violation: ese slot ya fue reservado por otro cliente al mismo tiempo
    if ((errCita as any)?.code === '23505') {
      return { error: 'Ese horario acaba de ser reservado. Por favor elige otro hueco.' }
    }
    return { error: 'No se pudo crear la cita' }
  }

  // Notificar al barbero por WhatsApp si tiene teléfono registrado
  const { data: barberoData, error: errBarbero } = await supabase
    .from('barberos')
    .select('nombre, telefono')
    .eq('id', barberoId)
    .single()

  console.log('[Cita] Barbero encontrado:', { nombre: barberoData?.nombre, telefono: barberoData?.telefono }, errBarbero ?? '')

  if (barberoData?.telefono) {
    console.log('[Cita] Intentando notificar barbero:', barberoData.telefono)

    const { data: servicioData } = await supabase
      .from('servicios')
      .select('nombre, duracion_min')
      .eq('id', servicioId)
      .single()

    const fechaFormateada = iniciaEn.toLocaleDateString('es-ES', {
      weekday: 'long', day: 'numeric', month: 'long',
    })
    const horaFormateada = iniciaEn.toLocaleTimeString('es-ES', {
      hour: '2-digit', minute: '2-digit',
    })
    const nombreMostrado = nombreCliente ?? telefono
    const nombreServicio = servicioData?.nombre ?? 'Servicio'
    const duracion       = servicioData?.duracion_min ? ` · ${servicioData.duracion_min} min` : ''

    const mensajeBarbero =
      `🔔 Nueva reserva:\n\n` +
      `📅 ${fechaFormateada} a las ${horaFormateada}\n` +
      `👤 ${nombreMostrado}\n` +
      `✂️ ${nombreServicio}${duracion}\n` +
      `📱 ${telefono}\n\n` +
      `¡Apuntado! 💈`

    // Await explícito para que los errores de Twilio aparezcan en los logs
    try {
      const msg = await enviarWhatsApp(barberoData.telefono, mensajeBarbero)
      console.log('[Cita] Notificación enviada al barbero, SID:', msg.sid)
    } catch (err) {
      console.error('[Cita] Error al notificar al barbero:', err)
    }
  } else {
    console.log('[Cita] Barbero sin teléfono registrado, no se envía notificación')
  }

  return { cita_id: cita.id, cliente_id: cliente.id }
}

// ─────────────────────────────────────────────────────────────────────────────
// CONFIRMAR CITA
// ─────────────────────────────────────────────────────────────────────────────

export async function confirmarCita(
  citaId: string,
): Promise<{ ok: true } | { error: string }> {
  const supabase = createAdminClient()
  const { error } = await supabase
    .from('citas')
    .update({ estado: 'confirmada', expira_en: null })
    .eq('id', citaId)

  return error ? { error: error.message } : { ok: true }
}

// ─────────────────────────────────────────────────────────────────────────────
// CANCELAR CITA (desde el cliente via chatbot)
// ─────────────────────────────────────────────────────────────────────────────

export async function cancelarCita(
  citaId: string,
): Promise<{ ok: true } | { error: string }> {
  const supabase = createAdminClient()
  const { error } = await supabase
    .from('citas')
    .update({ estado: 'cancelada' })
    .eq('id', citaId)
    .in('estado', ['pendiente', 'confirmada'])

  return error ? { error: error.message } : { ok: true }
}

// ─────────────────────────────────────────────────────────────────────────────
// CANCELAR CITA POR EL BARBERO — notifica al cliente y borra recordatorios
// ─────────────────────────────────────────────────────────────────────────────

export async function cancelarCitaPorBarbero(params: {
  citaId:         string
  barberiaId:     string
  nombreBarberia: string
  motivo?:        string
}): Promise<{ ok: true } | { error: string }> {
  const supabase = createAdminClient()
  const { citaId, barberiaId, nombreBarberia, motivo } = params

  type CitaConRelaciones = {
    id: string; inicia_en: string; estado: string
    cliente:  { nombre: string | null; telefono: string } | null
    servicio: { nombre: string } | null
    barbero:  { nombre: string } | null
  }

  const { data: cita } = await supabase
    .from('citas')
    .select(`
      id, inicia_en, estado,
      cliente:clientes(nombre, telefono),
      servicio:servicios(nombre),
      barbero:barberos(nombre)
    `)
    .eq('id', citaId)
    .eq('barberia_id', barberiaId)
    .single()

  if (!cita) return { error: 'Cita no encontrada' }
  if ((cita as any).estado === 'cancelada') return { error: 'La cita ya estaba cancelada' }

  const { error } = await supabase
    .from('citas')
    .update({ estado: 'cancelada' })
    .eq('id', citaId)

  if (error) return { error: error.message }

  // Cancelar recordatorios BullMQ (best-effort, no bloquea si falla)
  cancelarRecordatorios(citaId).catch((err) =>
    console.error('[Citas] Error al cancelar recordatorios:', err),
  )

  // Notificar al cliente por WhatsApp
  const c = cita as CitaConRelaciones
  const telefonoCliente = c.cliente?.telefono

  if (telefonoCliente) {
    const fechaFormateada = new Date(c.inicia_en).toLocaleDateString('es-ES', {
      weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Madrid',
    })
    const horaFormateada = new Date(c.inicia_en).toLocaleTimeString('es-ES', {
      hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid',
    })
    const nombre         = c.cliente?.nombre ?? 'cliente'
    const motivoTexto    = motivo ? ` por el siguiente motivo: ${motivo}` : ''

    const mensajeCliente =
      `Hola ${nombre}, te escribimos de *${nombreBarberia}*.\n\n` +
      `Lamentamos informarte que tu cita ha sido cancelada${motivoTexto}:\n\n` +
      `📅 ${fechaFormateada} a las ${horaFormateada}\n` +
      `✂️ ${c.servicio?.nombre ?? 'Servicio'}\n` +
      `💈 ${c.barbero?.nombre ?? 'Barbero'}\n\n` +
      `Disculpa las molestias. Puedes escribirnos para reservar una nueva cita cuando quieras. 🙏`

    enviarWhatsApp(telefonoCliente, mensajeCliente).catch((err) =>
      console.error('[Citas] Error al notificar cancelación al cliente:', err),
    )
  }

  return { ok: true }
}

// ─────────────────────────────────────────────────────────────────────────────
// LISTAR CITAS DEL CLIENTE
// ─────────────────────────────────────────────────────────────────────────────

export async function citasDelCliente(params: {
  barberiaId: string
  telefono:   string
}): Promise<CitaCompleta[]> {
  const supabase = createAdminClient()
  const { barberiaId, telefono } = params

  const { data } = await supabase
    .from('citas')
    .select(`
      *,
      barbero:barberos(nombre),
      servicio:servicios(nombre, duracion_min, precio),
      cliente:clientes(nombre, telefono)
    `)
    .eq('barberia_id', barberiaId)
    .gte('inicia_en', new Date().toISOString())
    .in('estado', ['pendiente', 'confirmada'])
    .order('inicia_en', { ascending: true })

  if (!data) return []

  return (data as CitaCompleta[]).filter(
    (c) => c.cliente?.telefono === telefono,
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// REGISTRAR CONSENTIMIENTO RGPD
// ─────────────────────────────────────────────────────────────────────────────

export async function registrarConsentimiento(params: {
  barberiaId: string
  telefono:   string
}): Promise<void> {
  const supabase = createAdminClient()
  await supabase
    .from('clientes')
    .update({ consentimiento_gdpr: true, consentimiento_en: new Date().toISOString() })
    .eq('barberia_id', params.barberiaId)
    .eq('telefono', params.telefono)
}
