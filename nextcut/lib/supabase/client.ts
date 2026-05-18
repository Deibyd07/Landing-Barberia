import { createBrowserClient } from '@supabase/ssr'
import type { Database } from '@/lib/types/database'

/**
 * Cliente de Supabase para el navegador (componentes 'use client').
 * Usa la clave anónima y respeta las políticas RLS del usuario autenticado.
 * Llama a esta función dentro del componente, no en el módulo raíz,
 * para que cada render cree el cliente con las cookies actualizadas.
 */
export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
