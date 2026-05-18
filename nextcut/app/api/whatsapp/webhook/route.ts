import { NextResponse } from 'next/server'
import twilio from 'twilio'
import { createAdminClient } from '@/lib/supabase/admin'
import { procesarMensaje } from '@/lib/chatbot/conversacion'
import { procesarMensajeBarbero } from '@/lib/chatbot/barbero'

/**
 * POST /api/whatsapp/webhook
 *
 * Endpoint que recibe mensajes entrantes de WhatsApp enviados por Twilio.
 * Flujo:
 *  1. Valida la firma HMAC-SHA1 de Twilio (seguridad)
 *  2. Extrae el número de la barbería (campo To) y el del cliente (campo From)
 *  3. Carga los datos de la barbería, sus barberos y servicios desde Supabase
 *  4. Llama al motor de conversación para obtener la respuesta
 *  5. Responde con TwiML para que Twilio entregue el mensaje de vuelta al cliente
 *
 * Configuración en Twilio:
 *  Sandbox / número de WhatsApp → Webhook URL: POST {TWILIO_WEBHOOK_URL}
 */
export async function POST(request: Request) {
  /* ── 1. Leer el cuerpo como texto plano (necesario para validar la firma) ── */
  const cuerpo = await request.text()
  const params = Object.fromEntries(new URLSearchParams(cuerpo))

  /* ── 2. Validar firma de Twilio (solo en producción) ──────────────────── */
  // En desarrollo con ngrok/localtunnel la URL no coincide con la registrada en Twilio,
  // lo que causa fallos de validación. En producción sí se valida para evitar suplantación.
  if (process.env.NODE_ENV === 'production') {
    const firma      = request.headers.get('x-twilio-signature') ?? ''
    const urlWebhook = process.env.TWILIO_WEBHOOK_URL!

    const esValida = twilio.validateRequest(
      process.env.TWILIO_AUTH_TOKEN!,
      firma,
      urlWebhook,
      params,
    )

    if (!esValida) {
      console.warn('[Webhook] Firma de Twilio inválida — posible intento de suplantación')
      return new Response('Firma inválida', { status: 403 })
    }
  }

  /* ── 3. Extraer campos del webhook ─────────────────────────────────────── */
  // From: número del cliente     ej: "whatsapp:+34600123456"
  // To:   número de la barbería  ej: "whatsapp:+14155238886"
  // Body: texto del mensaje
  const telefonoCliente  = params.From?.replace('whatsapp:', '') ?? ''
  const numeroBarberia   = params.To?.replace('whatsapp:', '') ?? ''
  const mensajeCliente   = (params.Body ?? '').trim()

  if (!telefonoCliente || !mensajeCliente) {
    return responderTwiml('No pude procesar tu mensaje. Inténtalo de nuevo.')
  }

  /* ── 4. Identificar la barbería por su número de WhatsApp ──────────────── */
  const supabase = createAdminClient()

  const { data: barberia } = await supabase
    .from('barberias')
    .select('*')
    .eq('numero_whatsapp', numeroBarberia)
    .eq('esta_activo', true)
    .single()

  if (!barberia) {
    console.error(`[Webhook] ❌ Barbería no encontrada para el número: ${numeroBarberia}`)
    return responderTwiml('Este servicio no está activo actualmente.')
  }

  /* ── 5. Detectar si el remitente es un barbero de esta barbería ────────── */
  const { data: barberoRemitente, error: errBarbero } = await supabase
    .from('barberos')
    .select('*')
    .eq('barberia_id', barberia.id)
    .eq('telefono', telefonoCliente)
    .single()

  if (errBarbero && errBarbero.code !== 'PGRST116') {
    // PGRST116 = no rows found (normal). Cualquier otro error es problema real.
    console.error('[Webhook] Error al buscar barbero:', errBarbero.message)
  }

  /* ── 6. Enrutar al motor correcto ──────────────────────────────────────── */
  let respuesta: string

  if (barberoRemitente) {
    // Flujo barbero: consulta de citas propias
    try {
      respuesta = await procesarMensajeBarbero({
        mensaje:  mensajeCliente,
        barbero:  barberoRemitente,
        barberia,
      })
    } catch (err) {
      console.error('[Webhook] Error en procesarMensajeBarbero:', err)
      respuesta = 'Lo siento, ha ocurrido un error. Inténtalo de nuevo. 🙏'
    }
  } else {
    // Flujo cliente: agendamiento con IA
    const [{ data: servicios }, { data: barberos }] = await Promise.all([
      supabase.from('servicios').select('*').eq('barberia_id', barberia.id),
      supabase.from('barberos').select('*').eq('barberia_id', barberia.id),
    ])

    try {
      respuesta = await procesarMensaje({
        telefono:  telefonoCliente,
        mensaje:   mensajeCliente,
        barberia,
        servicios: servicios ?? [],
        barberos:  barberos  ?? [],
      })
    } catch (err) {
      console.error('[Webhook] Error en procesarMensaje:', err)
      respuesta = 'Lo siento, ha ocurrido un error. Inténtalo de nuevo en unos minutos. 🙏'
    }
  }

  /* ── 7. Responder con TwiML ────────────────────────────────────────────── */
  console.log('[Webhook] Respuesta a enviar:', respuesta?.slice(0, 80))
  return responderTwiml(respuesta)
}

/* Genera una respuesta TwiML válida con el texto indicado.
   CDATA evita cualquier problema de escape — Twilio recibe el texto literal. */
function responderTwiml(texto: string): Response {
  const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Message><![CDATA[${texto}]]></Message>
</Response>`

  console.log('[Webhook] TwiML enviado:', twiml.slice(0, 200))

  return new Response(twiml, {
    status:  200,
    headers: { 'Content-Type': 'text/xml' },
  })
}
