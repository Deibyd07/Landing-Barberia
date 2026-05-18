import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Database } from '@/lib/types/database'

function manejadorCookies(cookieStore: ReturnType<typeof cookies>) {
  return {
    get(name: string) {
      return cookieStore.get(name)?.value
    },
    set(name: string, value: string, options: CookieOptions) {
      cookieStore.set({ name, value, ...options })
    },
    remove(name: string, options: CookieOptions) {
      cookieStore.set({ name, value: '', ...options })
    },
  }
}

/**
 * Cliente de Supabase para el servidor (Server Components, Route Handlers,
 * Server Actions). Lee y escribe cookies a través de la API de Next.js.
 * Usa la clave anónima → respeta RLS con la sesión del usuario.
 */
export function createClient() {
  const cookieStore = cookies()
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: manejadorCookies(cookieStore) },
  )
}

/**
 * Cliente con la clave de servicio — omite completamente las políticas RLS.
 * Usar EXCLUSIVAMENTE en el servidor para operaciones de backend:
 * webhooks de Stripe, webhooks de Twilio, chatbot de Claude, etc.
 * Nunca exponer SUPABASE_SERVICE_ROLE_KEY al cliente.
 */
export function createServiceClient() {
  const cookieStore = cookies()
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      cookies: manejadorCookies(cookieStore),
      auth: {
        autoRefreshToken: false,
        persistSession:   false,
      },
    },
  )
}
