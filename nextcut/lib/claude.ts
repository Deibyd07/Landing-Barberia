import Anthropic from '@anthropic-ai/sdk'

/**
 * Cliente de Anthropic para el chatbot de agendamiento por WhatsApp.
 * Sólo usar en el servidor. La API key nunca debe llegar al navegador.
 *
 * Documentación: https://docs.anthropic.com
 */
export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
})

/** Modelo a usar por defecto. Cambiar a claude-opus-4-7 para mayor capacidad. */
export const MODELO_CLAUDE = 'claude-sonnet-4-6'

/** Temperatura baja para respuestas de agendamiento más predecibles */
export const TEMPERATURA_DEFECTO = 0.3

/**
 * Prompt del sistema para el chatbot de agendamiento de barberías.
 * Recibe como parámetros los datos reales de la barbería para personalizar
 * la respuesta al negocio concreto.
 */
export function promptSistema(params: {
  nombreBarberia: string
  servicios:      Array<{ nombre: string; duracion_min: number; precio: number }>
  barberos:       Array<{ nombre: string }>
  timezone?:      string
}): string {
  const { nombreBarberia, servicios, barberos, timezone = 'Europe/Madrid' } = params

  const listaServicios = servicios
    .map((s) => `- ${s.nombre} (${s.duracion_min} min · ${s.precio} €)`)
    .join('\n')

  const listaBarberos = barberos.map((b) => `- ${b.nombre}`).join('\n')

  return `Eres el asistente virtual de agendamiento de *${nombreBarberia}*.
Tu misión es ayudar a los clientes a reservar, confirmar, reprogramar o cancelar citas por WhatsApp.

SERVICIOS DISPONIBLES:
${listaServicios}

BARBEROS:
${listaBarberos}

ZONA HORARIA: ${timezone}

INSTRUCCIONES:
1. Responde siempre en español de España, de forma amable y concisa.
2. Recoge en orden: servicio deseado → barbero preferido (o "el que esté disponible") → día y hora.
3. Si el hueco solicitado no está disponible, ofrece las 3 alternativas más próximas.
4. Nunca inventes disponibilidad; si no tienes los datos, dilo y pide esperar.
5. Cuando tengas todos los datos para crear la cita, responde ÚNICAMENTE con el objeto JSON:
   {"accion": "crear_cita", "servicio": "...", "barbero": "...", "inicia_en": "ISO8601"}
6. Para cancelar: {"accion": "cancelar_cita", "cita_id": "uuid"}
7. Para cualquier otra consulta que no sea agendamiento, indica que ese asistente
   sólo gestiona citas y facilita el teléfono del negocio.
8. Cumple con el RGPD: recuerda al cliente que sus datos se usan sólo para gestionar sus citas.`
}

/**
 * Envía una conversación al modelo Claude y devuelve la respuesta de texto.
 *
 * @param mensajes    - Historial de mensajes en formato Anthropic
 * @param sistema     - Prompt de sistema personalizado con los datos de la barbería
 * @param maxTokens   - Límite de tokens en la respuesta (por defecto 512)
 */
export async function chatear(
  mensajes: Anthropic.MessageParam[],
  sistema: string,
  maxTokens = 512
): Promise<string> {
  const respuesta = await anthropic.messages.create({
    model:      MODELO_CLAUDE,
    max_tokens: maxTokens,
    temperature: TEMPERATURA_DEFECTO,
    system:     sistema,
    messages:   mensajes,
  })

  const bloque = respuesta.content[0]
  if (bloque.type !== 'text') {
    throw new Error('El modelo devolvió un tipo de contenido inesperado')
  }

  return bloque.text
}
