import { Queue, Worker, type Job } from 'bullmq'
import { getRedis }  from '@/lib/redis'
import { enviarWhatsApp, PLANTILLAS } from '@/lib/twilio'
import { createAdminClient } from '@/lib/supabase/admin'

// ─────────────────────────────────────────────────────────────────────────────
// COLA DE RECORDATORIOS
// ─────────────────────────────────────────────────────────────────────────────

export const NOMBRE_COLA = 'recordatorios'

/** Datos que lleva cada job */
export interface DatosRecordatorio {
  citaId:          string
  telefono:        string
  tipo:            '24h' | '2h'
  nombreCliente?:  string
  nombreServicio?: string
  horaFormateada?: string  // ej: "10:30"
}

/**
 * Cola BullMQ que comparte la conexión Redis singleton.
 * Se instancia de forma lazy para evitar errores en entornos sin Redis durante el build.
 */
let _cola: Queue | null = null

export function getCola(): Queue {
  if (!_cola) {
    _cola = new Queue(NOMBRE_COLA, {
      connection: getRedis(),
      defaultJobOptions: {
        removeOnComplete: true,   // liberar memoria tras ejecutarse
        removeOnFail:     100,    // mantener los últimos 100 fallos para diagnóstico
        attempts:         3,
        backoff: { type: 'exponential', delay: 5_000 },
      },
    })
  }
  return _cola
}

// ─────────────────────────────────────────────────────────────────────────────
// LÓGICA DE HORARIO — normativa española 8h–21h
// Si el momento calculado cae fuera de esa franja, se ajusta al inicio del
// siguiente período permitido para no molestar al cliente.
// ─────────────────────────────────────────────────────────────────────────────

const HORA_MIN = 8   // 08:00
const HORA_MAX = 21  // 21:00
const TZ = 'Europe/Madrid'

function ajustarFranjaHoraria(fecha: Date): Date {
  const tz = new Intl.DateTimeFormat('es-ES', {
    timeZone:  TZ,
    hour:      'numeric',
    minute:    'numeric',
    hour12:    false,
  }).formatToParts(fecha)

  const hora   = parseInt(tz.find((p) => p.type === 'hour')!.value, 10)
  const minuto = parseInt(tz.find((p) => p.type === 'minute')!.value, 10)
  const horaDecimal = hora + minuto / 60

  if (horaDecimal >= HORA_MIN && horaDecimal < HORA_MAX) {
    return fecha  // ya está en franja permitida
  }

  /* Fuera de franja: mover al día siguiente a las 08:00 */
  const ajustada = new Date(fecha)
  if (horaDecimal >= HORA_MAX) {
    ajustada.setDate(ajustada.getDate() + 1)
  }
  /* Poner a las 08:00 hora española */
  ajustada.setHours(HORA_MIN, 0, 0, 0)
  return ajustada
}

// ─────────────────────────────────────────────────────────────────────────────
// PROGRAMAR RECORDATORIOS
// Se llama al crear una cita confirmada con consentimiento RGPD.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Programa dos jobs: recordatorio 24h antes y 2h antes de la cita.
 * Sólo programa un job si el delay es positivo (la hora objetivo está en el futuro).
 */
export async function programarRecordatorios(params: {
  citaId:          string
  telefono:        string
  iniciaEn:        Date
  nombreCliente?:  string
  nombreServicio?: string
}): Promise<void> {
  const { citaId, telefono, iniciaEn, nombreCliente, nombreServicio } = params

  const horaFormateada = iniciaEn.toLocaleTimeString('es-ES', {
    hour: '2-digit', minute: '2-digit', timeZone: TZ,
  })

  const ahora = Date.now()

  const momentos: { tipo: '24h' | '2h'; objetivo: Date }[] = [
    { tipo: '24h', objetivo: new Date(iniciaEn.getTime() - 24 * 60 * 60_000) },
    { tipo: '2h',  objetivo: new Date(iniciaEn.getTime() -  2 * 60 * 60_000) },
  ]

  for (const { tipo, objetivo } of momentos) {
    const ajustado = ajustarFranjaHoraria(objetivo)
    const delay    = ajustado.getTime() - ahora

    if (delay <= 0) continue   // la hora de envío ya pasó, no tiene sentido

    const datos: DatosRecordatorio = {
      citaId,
      telefono,
      tipo,
      nombreCliente,
      nombreServicio,
      horaFormateada,
    }

    await getCola().add('recordatorio', datos, {
      jobId: `${citaId}:${tipo}`,   // ID fijo para poder cancelarlo después
      delay,
    })
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// CANCELAR RECORDATORIOS
// Se llama al cancelar una cita para evitar mensajes sobre citas inexistentes.
// ─────────────────────────────────────────────────────────────────────────────

export async function cancelarRecordatorios(citaId: string): Promise<void> {
  const cola = getCola()
  await Promise.allSettled([
    cola.remove(`${citaId}:24h`),
    cola.remove(`${citaId}:2h`),
  ])
}

// ─────────────────────────────────────────────────────────────────────────────
// WORKER — procesa los jobs y envía los mensajes de WhatsApp
// Debe ejecutarse en un proceso separado (ej: scripts/worker.ts o un Cron Job).
// ─────────────────────────────────────────────────────────────────────────────

export function iniciarWorker(): Worker {
  const worker = new Worker<DatosRecordatorio>(
    NOMBRE_COLA,
    async (job: Job<DatosRecordatorio>) => {
      const {
        citaId, telefono, tipo, nombreCliente, nombreServicio, horaFormateada,
      } = job.data

      /* Verificar que la cita sigue activa antes de enviar */
      const supabase = createAdminClient()
      const { data: cita } = await supabase
        .from('citas')
        .select('estado, inicia_en')
        .eq('id', citaId)
        .single()

      if (!cita || !['confirmada', 'pendiente'].includes(cita.estado)) {
        console.log(`[Recordatorio] Cita ${citaId} cancelada o inexistente. Job omitido.`)
        return
      }

      /* Construir el mensaje según el tipo */
      let mensaje: string

      if (tipo === '24h') {
        const horaReal = new Date(cita.inicia_en).toLocaleTimeString('es-ES', {
          hour: '2-digit', minute: '2-digit', timeZone: TZ,
        })
        mensaje = PLANTILLAS.recordatorio24h(
          nombreCliente ?? 'cliente',
          horaReal,
          nombreServicio ?? 'tu servicio',
        )
      } else {
        mensaje = PLANTILLAS.recordatorio2h(
          nombreCliente ?? 'cliente',
          horaFormateada ?? '',
        )
      }

      /* Enviar por WhatsApp */
      const msg = await enviarWhatsApp(telefono, mensaje)

      /* Guardar el SID de Twilio en la cita para trazabilidad */
      await supabase
        .from('citas')
        .update({ twilio_message_sid: msg.sid })
        .eq('id', citaId)

      console.log(`[Recordatorio ${tipo}] Enviado a ${telefono}, SID: ${msg.sid}`)
    },
    {
      connection: getRedis(),
      concurrency: 5,
    },
  )

  worker.on('failed', (job, err) => {
    console.error(`[Recordatorio] Job ${job?.id} fallido:`, err.message)
  })

  return worker
}
