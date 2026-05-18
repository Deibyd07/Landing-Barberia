import OpenAI from 'openai'

/** Modelo activo. Se lee de la variable de entorno para cambiar sin tocar código. */
export const MODELO = process.env.OPENROUTER_MODEL ?? 'llama-3.1-8b-instant'

/**
 * Envía una conversación al modelo y devuelve la respuesta como texto.
 * El cliente Groq se instancia dentro de la función para que process.env
 * se lea en tiempo de ejecución, no al importar el módulo.
 *
 * @param mensajes  - Historial en formato OpenAI (role + content)
 * @param sistema   - System prompt generado por lib/chatbot/prompt.ts
 * @param maxTokens - Límite de tokens en la respuesta (por defecto 512)
 */
export async function chatear(
  mensajes: OpenAI.Chat.ChatCompletionMessageParam[],
  sistema: string,
  maxTokens = 512,
): Promise<string> {
  const client = new OpenAI({
    baseURL: 'https://api.groq.com/openai/v1',
    apiKey:  process.env.GROQ_API_KEY!,
  })

  const respuesta = await client.chat.completions.create({
    model:       process.env.OPENROUTER_MODEL ?? MODELO,
    max_tokens:  maxTokens,
    temperature: 0.3,
    messages: [
      { role: 'system', content: sistema },
      ...mensajes,
    ],
  })

  const contenido = respuesta.choices?.[0]?.message?.content
  if (!contenido) throw new Error(`Groq sin respuesta: ${JSON.stringify((respuesta as any).error ?? 'choices vacío')}`)
  return contenido
}
