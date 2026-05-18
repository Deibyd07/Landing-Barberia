import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/lib/types/database'

/**
 * Cliente Supabase con la clave de servicio, sin cookies.
 * Para usar en:
 *   - lib/chatbot/citas.ts         (operaciones de negocio del chatbot)
 *   - lib/chatbot/conversacion.ts  (motor de conversación)
 *   - lib/recordatorios/jobs.ts    (BullMQ workers, fuera del contexto Next.js)
 *
 * Omite completamente RLS. NUNCA usar en el cliente ni en Server Components
 * que manejen datos del usuario autenticado.
 */
export function createAdminClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  )
}
