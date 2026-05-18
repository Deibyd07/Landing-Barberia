// lib/chatbot/barbero.ts
// Motor de conversación para el flujo de barbero.
// Se activa cuando el número que escribe pertenece a un barbero registrado.

import { fromZonedTime, toZonedTime } from 'date-fns-tz'
import { createAdminClient } from '@/lib/supabase/admin'
import { cancelarCitaPorBarbero } from '@/lib/chatbot/citas'
import {
  guardarCancelacionPendiente,
  obtenerCancelacionPendiente,
  limpiarCancelacionPendiente,
} from '@/lib/chatbot/sesiones'
import type { Barberia, Barbero } from '@/lib/types/database'

const TZ = 'Europe/Madrid'

// ─────────────────────────────────────────────────────────────────────────────
// TIPOS
// ─────────────────────────────────────────────────────────────────────────────

type CitaBarbero = {
  id:        string
  inicia_en: string
  estado:    string
  cliente: { nombre: string | null; telefono: string } | null
  servicio: { nombre: string; duracion_min: number } | null
}

// ─────────────────────────────────────────────────────────────────────────────
// UTILIDADES DE TEXTO
// ─────────────────────────────────────────────────────────────────────────────

function normalizar(texto: string): string {
  return texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim()
}

function esConfirmacion(mensaje: string): boolean {
  return /^(si|sí|confirmo|cancela|de acuerdo|ok|vale|adelante|correcto|exacto)\b/.test(normalizar(mensaje))
}

function esNegacion(mensaje: string): boolean {
  return /^(no|nope|para|detén|deja)\b/.test(normalizar(mensaje))
}

function tieneIntentoCancelacion(mensaje: string): boolean {
  const t = normalizar(mensaje)
  return t.includes('cancelar') || t.includes('cancela') || t.includes('necesito cancelar')
}

function tieneIntentoCitas(mensaje: string): boolean {
  const t = normalizar(mensaje)
  return (
    t.includes('cita') || t.includes('reserva') || t.includes('agenda') ||
    t.includes('hoy')  || t.includes('manana')  || t.includes('proxima')
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// EXTRACCIÓN DE HORA
// Reconoce: "las 10", "las 16:00", "a las 10:30", "10h", "16h"
// ─────────────────────────────────────────────────────────────────────────────

function extraerHora(mensaje: string): number | null {
  const match = mensaje.match(/(?:a las|las)\s*(\d{1,2})(?::(\d{2}))?|(\d{1,2})h\b/i)
  if (!match) return null
  return parseInt(match[1] ?? match[3])
}

// ─────────────────────────────────────────────────────────────────────────────
// EXTRACCIÓN DE MOTIVO
// Detecta texto después de coma o palabras clave de causa
// ─────────────────────────────────────────────────────────────────────────────

function extraerMotivo(mensaje: string): string | undefined {
  const matchComa = mensaje.match(/,\s*(.+)$/)
  if (matchComa?.[1]) return matchComa[1].trim()

  const matchPor = mensaje.match(/(?:porque|por motivo de|por)\s+(.+)$/i)
  if (matchPor?.[1]) return matchPor[1].trim()

  return undefined
}

// ─────────────────────────────────────────────────────────────────────────────
// DETECCIÓN DE FECHA — igual que en el flujo de consulta
// ─────────────────────────────────────────────────────────────────────────────

function detectarFecha(mensaje: string): Date {
  const texto = normalizar(mensaje)

  const hoy = toZonedTime(new Date(), TZ)
  hoy.setHours(0, 0, 0, 0)

  if (/\bhoy\b/.test(texto)) return fromZonedTime(hoy, TZ)

  if (/\bmanana\b/.test(texto)) {
    const manana = new Date(hoy)
    manana.setDate(manana.getDate() + 1)
    return fromZonedTime(manana, TZ)
  }

  const diasSemana: Record<string, number> = {
    lunes: 1, martes: 2, miercoles: 3, jueves: 4,
    viernes: 5, sabado: 6, domingo: 0,
  }
  for (const [dia, numDia] of Object.entries(diasSemana)) {
    if (texto.includes(dia)) {
      const objetivo = new Date(hoy)
      const hoyDia   = hoy.getDay()
      let diff = numDia - hoyDia
      if (diff <= 0) diff += 7
      objetivo.setDate(hoy.getDate() + diff)
      return fromZonedTime(objetivo, TZ)
    }
  }

  const matchFecha = texto.match(/(\d{1,2})[\/\-](\d{1,2})/)
  if (matchFecha) {
    const dia  = parseInt(matchFecha[1])
    const mes  = parseInt(matchFecha[2]) - 1
    const anio = hoy.getFullYear()
    const fecha = new Date(anio, mes, dia)
    if (fecha < hoy) fecha.setFullYear(fecha.getFullYear() + 1)
    return fromZonedTime(fecha, TZ)
  }

  return fromZonedTime(hoy, TZ)  // por defecto: hoy
}

// ─────────────────────────────────────────────────────────────────────────────
// FORMATEO
// ─────────────────────────────────────────────────────────────────────────────

function formatearFechaES(fecha: Date): string {
  return fecha.toLocaleDateString('es-ES', {
    weekday: 'long', day: 'numeric', month: 'long', timeZone: TZ,
  })
}

function formatearHora(fecha: Date): string {
  return fecha.toLocaleTimeString('es-ES', {
    hour: '2-digit', minute: '2-digit', timeZone: TZ,
  })
}

function formatearListaCitas(citas: CitaBarbero[], labelFecha: string): string {
  if (citas.length === 0) {
    return `No tienes citas programadas para ${labelFecha} 😊`
  }

  const totalMinutos = citas.reduce((acc, c) => acc + (c.servicio?.duracion_min ?? 0), 0)
  const horas        = Math.floor(totalMinutos / 60)
  const minutos      = totalMinutos % 60
  const durTotal     = horas > 0
    ? `${horas}h${minutos > 0 ? ` ${minutos}min` : ''}`
    : `${minutos}min`

  const lineas = citas.map((c) => {
    const hora      = formatearHora(new Date(c.inicia_en))
    const cliente   = c.cliente?.nombre ?? c.cliente?.telefono ?? 'Cliente'
    const servicio  = c.servicio?.nombre ?? 'Servicio'
    const duracion  = c.servicio?.duracion_min ? ` · ${c.servicio.duracion_min} min` : ''
    const telefono  = c.cliente?.telefono ? `\n📱 ${c.cliente.telefono}` : ''
    return `⏰ ${hora} — ${cliente}\n✂️ ${servicio}${duracion}${telefono}`
  })

  return `📅 Tus citas del ${labelFecha}:\n\n${lineas.join('\n\n')}\n\nTotal: ${citas.length} cita${citas.length > 1 ? 's' : ''} · ${durTotal}`
}

// ─────────────────────────────────────────────────────────────────────────────
// BUSCAR CITA PARA CANCELAR
// ─────────────────────────────────────────────────────────────────────────────

async function buscarCitaParaCancelar(params: {
  mensaje:  string
  barbero:  Barbero
  barberia: Barberia
}): Promise<string> {
  const { mensaje, barbero, barberia } = params
  const supabase = createAdminClient()

  const fecha  = detectarFecha(mensaje)
  const hora   = extraerHora(mensaje)
  const motivo = extraerMotivo(mensaje)

  const fechaMadrid = toZonedTime(fecha, TZ)
  const anio = fechaMadrid.getFullYear()
  const mes  = fechaMadrid.getMonth()
  const dia  = fechaMadrid.getDate()

  const inicioDia = fromZonedTime(new Date(anio, mes, dia,  0,  0,  0,   0), TZ)
  const finDia    = fromZonedTime(new Date(anio, mes, dia, 23, 59, 59, 999), TZ)

  const { data } = await supabase
    .from('citas')
    .select(`
      id, inicia_en, estado,
      cliente:clientes(nombre, telefono),
      servicio:servicios(nombre, duracion_min)
    `)
    .eq('barbero_id', barbero.id)
    .gte('inicia_en', inicioDia.toISOString())
    .lte('inicia_en',  finDia.toISOString())
    .in('estado', ['pendiente', 'confirmada'])
    .order('inicia_en', { ascending: true })

  let citas = (data ?? []) as CitaBarbero[]

  // Filtrar por hora si el barbero la especificó
  if (hora !== null) {
    citas = citas.filter((c) => {
      const hCita = new Date(c.inicia_en).toLocaleTimeString('es-ES', {
        hour: '2-digit', timeZone: TZ,
      })
      return parseInt(hCita) === hora
    })
  }

  if (citas.length === 0) {
    const labelFecha = formatearFechaES(fecha)
    const labelHora  = hora !== null ? ` a las ${hora}:00` : ''
    return `No encontré ninguna cita${labelHora} el ${labelFecha}. Comprueba la fecha y la hora.`
  }

  if (citas.length > 1) {
    const lineas = citas.map((c) => {
      const h = formatearHora(new Date(c.inicia_en))
      const cliente = c.cliente?.nombre ?? c.cliente?.telefono ?? 'Cliente'
      return `⏰ ${h} — ${cliente} · ${c.servicio?.nombre ?? ''}`
    })
    return `Encontré varias citas ese día:\n\n${lineas.join('\n')}\n\nSé más específico con la hora para cancelar la correcta.`
  }

  // Exactamente una cita → pedir confirmación
  const cita    = citas[0]
  const hora_   = formatearHora(new Date(cita.inicia_en))
  const fecha_  = formatearFechaES(new Date(cita.inicia_en))
  const cliente = cita.cliente?.nombre ?? cita.cliente?.telefono ?? 'Cliente'

  await guardarCancelacionPendiente(barbero.id, {
    citaId:          cita.id,
    iniciaEn:        cita.inicia_en,
    clienteNombre:   cita.cliente?.nombre ?? null,
    clienteTelefono: cita.cliente?.telefono ?? '',
    servicioNombre:  cita.servicio?.nombre ?? 'Servicio',
    motivo,
  })

  return (
    `He encontrado esta cita:\n\n` +
    `📅 ${fecha_} a las ${hora_}\n` +
    `👤 ${cliente}\n` +
    `✂️ ${cita.servicio?.nombre ?? 'Servicio'}` +
    (cita.servicio?.duracion_min ? ` · ${cita.servicio.duracion_min} min` : '') +
    `\n\n¿Confirmas que quieres cancelarla? Responde *SÍ* para cancelar o *NO* para dejarlo estar.`
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// FUNCIÓN PRINCIPAL
// ─────────────────────────────────────────────────────────────────────────────

export async function procesarMensajeBarbero(params: {
  mensaje:  string
  barbero:  Barbero
  barberia: Barberia
}): Promise<string> {
  const { mensaje, barbero, barberia } = params

  // ── 1. ¿Hay una cancelación pendiente de confirmar en Redis? ──────────────
  const cancelacionPendiente = await obtenerCancelacionPendiente(barbero.id)

  if (cancelacionPendiente) {
    if (esConfirmacion(mensaje)) {
      await limpiarCancelacionPendiente(barbero.id)

      const resultado = await cancelarCitaPorBarbero({
        citaId:         cancelacionPendiente.citaId,
        barberiaId:     barberia.id,
        nombreBarberia: barberia.nombre,
        motivo:         cancelacionPendiente.motivo,
      })

      if ('error' in resultado) {
        return `No pude cancelar la cita: ${resultado.error}`
      }

      const cliente = cancelacionPendiente.clienteNombre ?? cancelacionPendiente.clienteTelefono
      return `✅ Cita cancelada. ${cliente} recibirá una notificación ahora mismo.`
    }

    if (esNegacion(mensaje)) {
      await limpiarCancelacionPendiente(barbero.id)
      return `De acuerdo, no se ha cancelado nada. ✋`
    }
    // Si no es confirmación ni negación, ignorar el estado pendiente y procesar el mensaje normal
  }

  // ── 2. ¿Intención de cancelar una cita? ──────────────────────────────────
  if (tieneIntentoCancelacion(mensaje)) {
    return buscarCitaParaCancelar({ mensaje, barbero, barberia })
  }

  // ── 3. ¿Consulta de citas? (flujo original) ───────────────────────────────
  if (!tieneIntentoCitas(mensaje)) {
    return (
      `Hola ${barbero.nombre.split(' ')[0]} 👋 Puedo ayudarte con:\n\n` +
      `📅 *Consultar citas*\n"mis citas hoy", "citas mañana", "citas del jueves"\n\n` +
      `❌ *Cancelar una cita*\n"cancelar cita de las 10", "cancelar cita de Juan del martes"`
    )
  }

  const supabase   = createAdminClient()
  const texto      = normalizar(mensaje)
  const esProximas = /\bproximas?\b/.test(texto)
  const fecha      = detectarFecha(mensaje)

  const fechaMadrid = toZonedTime(fecha, TZ)
  const anio = fechaMadrid.getFullYear()
  const mes  = fechaMadrid.getMonth()
  const dia  = fechaMadrid.getDate()

  let query = supabase
    .from('citas')
    .select(`
      id, inicia_en, estado,
      cliente:clientes(nombre, telefono),
      servicio:servicios(nombre, duracion_min)
    `)
    .eq('barbero_id', barbero.id)
    .in('estado', ['pendiente', 'confirmada'])
    .order('inicia_en', { ascending: true })

  if (esProximas) {
    const inicio = fromZonedTime(new Date(anio, mes, dia, 0, 0, 0, 0), TZ)
    const fin    = fromZonedTime(new Date(anio, mes, dia + 7, 23, 59, 59, 999), TZ)
    query = query.gte('inicia_en', inicio.toISOString()).lt('inicia_en', fin.toISOString())
  } else {
    const inicioDia = fromZonedTime(new Date(anio, mes, dia,  0,  0,  0,   0), TZ)
    const finDia    = fromZonedTime(new Date(anio, mes, dia, 23, 59, 59, 999), TZ)
    query = query.gte('inicia_en', inicioDia.toISOString()).lte('inicia_en', finDia.toISOString())
  }

  const { data } = await query
  const citas = (data ?? []) as CitaBarbero[]

  const labelFecha = esProximas ? 'los próximos 7 días' : formatearFechaES(fecha)
  return formatearListaCitas(citas, labelFecha)
}
