import twilio from 'twilio'

/**
 * Cliente de Twilio para enviar mensajes de WhatsApp.
 * Sólo usar en el servidor (Route Handlers, Server Actions, cron jobs).
 *
 * Documentación: https://www.twilio.com/docs/whatsapp
 */
export const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID!,
  process.env.TWILIO_AUTH_TOKEN!
)

/** Número de origen con prefijo requerido por Twilio para WhatsApp */
export const WHATSAPP_FROM = `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`

/**
 * Envía un mensaje de WhatsApp a un número de teléfono.
 *
 * @param destinatario - Número en formato E.164, ej: +34600123456
 * @param cuerpo       - Texto del mensaje (máx. 1600 caracteres)
 * @returns            El mensaje creado por Twilio con su SID
 */
export async function enviarWhatsApp(destinatario: string, cuerpo: string) {
  return twilioClient.messages.create({
    from: WHATSAPP_FROM,
    to:   `whatsapp:${destinatario}`,
    body: cuerpo,
  })
}

/**
 * Plantillas de mensajes predefinidos para los recordatorios automáticos.
 * Personaliza el texto antes de usar en producción.
 */
export const PLANTILLAS = {
  recordatorio24h: (nombre: string, hora: string, barbero: string) =>
    `Hola ${nombre} 👋 Te recordamos tu cita mañana a las *${hora}* con ${barbero}. ¿Confirmas? Responde *SÍ* para confirmar o *NO* para cancelar.`,

  recordatorio2h: (nombre: string, hora: string) =>
    `¡Tu cita es en 2 horas! ⏰ A las *${hora}*. Te esperamos. Si necesitas cancelar, responde *CANCELAR*.`,

  confirmacion: (nombre: string, servicio: string, hora: string, barbero: string) =>
    `✅ Cita confirmada para ${nombre}.\n\n*Servicio:* ${servicio}\n*Hora:* ${hora}\n*Barbero:* ${barbero}\n\nTe enviaremos un recordatorio 24 h antes.`,

  cancelacion: (nombre: string) =>
    `Tu cita ha sido cancelada, ${nombre}. Si quieres reservar de nuevo, escríbenos cuando quieras. ✂️`,
} as const
