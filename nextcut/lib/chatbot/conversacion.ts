import { chatear } from '@/lib/openrouter'
import { generarPrompt } from '@/lib/chatbot/prompt'
import { getSesion, guardarSesion, type MensajeChat } from '@/lib/chatbot/sesiones'
import {
  consultarDisponibilidad,
  crearCita,
  cancelarCita,
  citasDelCliente,
  registrarConsentimiento,
} from '@/lib/chatbot/citas'
import { programarRecordatorios, cancelarRecordatorios } from '@/lib/recordatorios/jobs'
import { createAdminClient } from '@/lib/supabase/admin'
import type { Barberia, Barbero, Servicio } from '@/lib/types/database'

type Mensaje = MensajeChat

// ─────────────────────────────────────────────────────────────────────────────
// EXTRACCIÓN DE ACCIONES JSON
// El modelo devuelve una respuesta que puede ser texto puro o un JSON de acción.
// ─────────────────────────────────────────────────────────────────────────────

type AccionBase = { accion: string }

function extraerAccion(texto: string): (AccionBase & Record<string, unknown>) | null {
  /* Buscamos el primer bloque JSON que contenga la clave "accion" */
  const match = texto.match(/\{[^{}]*"accion"\s*:[^{}]*\}/s)
  if (!match) return null
  try {
    return JSON.parse(match[0]) as AccionBase & Record<string, unknown>
  } catch {
    return null
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// EJECUTAR ACCIÓN
// Traduce el JSON del modelo a operaciones reales en Supabase / BullMQ / Twilio
// ─────────────────────────────────────────────────────────────────────────────

async function ejecutarAccion(
  accion: AccionBase & Record<string, unknown>,
  barberia: Barberia,
  servicios: Servicio[],
  telefono: string,
): Promise<string> {
  const supabase = createAdminClient()

  switch (accion.accion) {

    /* ── Consultar disponibilidad ────────────────────────────── */
    case 'consultar_disponibilidad': {
      const servicioId = accion.servicio_id as string
      const barberoId  = accion.barbero_id  as string | null
      const fechaStr   = accion.fecha       as string

      const servicio = servicios.find((s) => s.id === servicioId)
      if (!servicio) return 'No encontré ese servicio. ¿Puedes repetirlo?'

      const fecha = new Date(fechaStr)
      if (isNaN(fecha.getTime())) return 'La fecha no es válida. Intenta con formato DD/MM/YYYY.'

      /* Si no hay preferencia de barbero, buscamos en todos */
      const { data: barberos } = await supabase
        .from('barberos')
        .select('id, nombre, horario')
        .eq('barberia_id', barberia.id)

      const candidatos = barberoId
        ? (barberos ?? []).filter((b) => b.id === barberoId)
        : (barberos ?? [])

      const resultados: { barbero: string; slots: string[] }[] = []

      for (const b of candidatos) {
        const slots = await consultarDisponibilidad({
          barberiaId:  barberia.id,
          barberoId:   b.id,
          fecha,
          duracionMin: servicio.duracion_min,
        })

        if (slots.length > 0) {
          /* Devolvemos máximo 5 huecos por barbero */
          const horasFormateadas = slots.slice(0, 5).map((d) =>
            d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' }),
          )
          resultados.push({ barbero: b.nombre, slots: horasFormateadas })
        }
      }

      if (resultados.length === 0) {
        return `No hay huecos disponibles el ${fecha.toLocaleDateString('es-ES')} para ese servicio. ¿Pruebo otro día?`
      }

      const fechaFmt = fecha.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })
      const lineas = resultados.map(
        (r) => `*${r.barbero}*: ${r.slots.join(', ')}`,
      )
      return `Huecos disponibles el ${fechaFmt}:\n${lineas.join('\n')}\n\n¿Cuál te viene bien? Dime la hora y confirmo la reserva.`
    }

    /* ── Crear cita ──────────────────────────────────────────── */
    case 'crear_cita': {
      const resultado = await crearCita({
        barberiaId: barberia.id,
        barberoId:  accion.barbero_id as string,
        servicioId: accion.servicio_id as string,
        telefono,
        iniciaEn:   new Date(accion.inicia_en as string),
      })

      if ('error' in resultado) {
        return `Vaya, no pude hacer la reserva: ${resultado.error}. ¿Lo intentamos de nuevo?`
      }

      /* Programar recordatorios automáticos si el cliente tiene consentimiento */
      const { data: cliente } = await supabase
        .from('clientes')
        .select('consentimiento_gdpr, nombre')
        .eq('barberia_id', barberia.id)
        .eq('telefono', telefono)
        .single()

      const iniciaEn = new Date(accion.inicia_en as string)
      const servicio = servicios.find((s) => s.id === (accion.servicio_id as string))

      if (cliente?.consentimiento_gdpr) {
        await programarRecordatorios({
          citaId:     resultado.cita_id,
          telefono,
          iniciaEn,
          nombreCliente: cliente.nombre ?? undefined,
          nombreServicio: servicio?.nombre,
        })
      }

      const horaFmt = iniciaEn.toLocaleTimeString('es-ES', {
        hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid',
      })
      const fechaFmt = iniciaEn.toLocaleDateString('es-ES', {
        weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Madrid',
      })

      return `✅ ¡Reserva hecha! Te esperamos el *${fechaFmt} a las ${horaFmt}* para *${servicio?.nombre ?? 'el servicio'}*.\n\nTe mandaremos un recordatorio el día anterior. Si necesitas cancelar, escríbenos aquí. ✂️`
    }

    /* ── Cancelar cita ───────────────────────────────────────── */
    case 'cancelar_cita': {
      const citaId = accion.cita_id as string
      const resultado = await cancelarCita(citaId)

      if ('error' in resultado) {
        return 'No pude cancelar esa cita. Puede que ya esté cancelada o no te pertenezca.'
      }

      await cancelarRecordatorios(citaId)
      return '❌ Cita cancelada. Si quieres reservar otro día, escríbenos cuando quieras.'
    }

    /* ── Listar citas ────────────────────────────────────────── */
    case 'listar_citas': {
      const citas = await citasDelCliente({ barberiaId: barberia.id, telefono })

      if (citas.length === 0) {
        return 'No tienes citas próximas con nosotros. ¿Quieres reservar una?'
      }

      const lineas = citas.map((c) => {
        const fecha = new Date(c.inicia_en).toLocaleDateString('es-ES', {
          weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
          timeZone: 'Europe/Madrid',
        })
        return `• ${fecha} — ${c.servicio?.nombre} con ${c.barbero?.nombre}`
      })

      return `Tus próximas citas:\n${lineas.join('\n')}\n\n¿Quieres cancelar alguna?`
    }

    /* ── Registrar consentimiento RGPD ───────────────────────── */
    case 'registrar_consentimiento': {
      await registrarConsentimiento({ barberiaId: barberia.id, telefono })
      return '¡Perfecto, gracias! 👍 Te guardaremos en nuestra agenda y recibirás recordatorios de tus citas. Ahora, ¿cómo te puedo ayudar?'
    }

    default:
      return 'No entendí la acción solicitada. ¿Puedes repetirlo?'
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// PROCESAR MENSAJE — función principal del chatbot
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Recibe un mensaje de WhatsApp y devuelve la respuesta del chatbot.
 *
 * Flujo:
 *  1. Lee el historial de Redis
 *  2. Añade el mensaje del usuario
 *  3. Llama a OpenRouter con el system prompt de la barbería
 *  4. Si la respuesta es una acción JSON, la ejecuta en Supabase
 *  5. Guarda el historial actualizado en Redis
 *  6. Devuelve el texto de respuesta final
 */
export async function procesarMensaje(params: {
  telefono:  string
  mensaje:   string
  barberia:  Barberia
  servicios: Servicio[]
  barberos:  Barbero[]
}): Promise<string> {
  const { telefono, mensaje, barberia, servicios, barberos } = params

  const historial = await getSesion(telefono, barberia.id)
  const sistema   = generarPrompt({ barberia, servicios, barberos })

  const mensajesConNuevo: Mensaje[] = [
    ...historial,
    { role: 'user', content: mensaje },
  ]

  let respuestaFinal: string

  try {
    const respuestaModelo = await chatear(mensajesConNuevo, sistema)
    const accion = extraerAccion(respuestaModelo)

    if (accion) {
      /* El modelo devolvió una acción → ejecutar y devolver resultado */
      respuestaFinal = await ejecutarAccion(accion, barberia, servicios, telefono)

      /* Guardamos en el historial: el JSON como turno del asistente + el resultado */
      await guardarSesion(telefono, barberia.id, [
        ...mensajesConNuevo,
        { role: 'assistant', content: respuestaModelo },
        { role: 'assistant', content: respuestaFinal },
      ])
    } else {
      /* Respuesta de texto normal */
      respuestaFinal = respuestaModelo
      await guardarSesion(telefono, barberia.id, [
        ...mensajesConNuevo,
        { role: 'assistant', content: respuestaFinal },
      ])
    }
  } catch (err) {
    console.error('[Chatbot] Error al procesar mensaje:', err)
    respuestaFinal = 'Lo siento, en este momento no puedo atenderte. Inténtalo de nuevo en unos minutos. 🙏'
  }

  return respuestaFinal
}
