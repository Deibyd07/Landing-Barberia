import { NextResponse } from 'next/server'
import { auth, currentUser } from '@clerk/nextjs/server'
import { createAdminClient } from '@/lib/supabase/admin'

async function verificarAdmin() {
  const { userId } = await auth()
  return !!userId
}

const DEFAULTS = {
  precio_starter: '49',
  precio_pro:     '99',
  precio_scale:   '199',
  email_alertas:  '',
}

// GET — datos de configuración del sistema
export async function GET() {
  if (!await verificarAdmin()) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  const [user, supabase] = [await currentUser(), createAdminClient()]

  // Leer tabla configuracion con fallback si no existe
  const config = { ...DEFAULTS }
  let tablaExiste = false
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any).from('configuracion').select('clave, valor')
    if (!error && Array.isArray(data)) {
      tablaExiste = true
      for (const row of data as { clave: string; valor: string }[]) {
        if (row.clave in config) {
          (config as Record<string, string>)[row.clave] = row.valor
        }
      }
    }
  } catch { /* la tabla aún no existe */ }

  // Estado de las integraciones según variables de entorno
  const integraciones = {
    stripe:     !!process.env.STRIPE_SECRET_KEY    && !process.env.STRIPE_SECRET_KEY.endsWith('...'),
    twilio:     !!process.env.TWILIO_ACCOUNT_SID   && process.env.TWILIO_ACCOUNT_SID.startsWith('AC'),
    openrouter: !!process.env.OPENROUTER_API_KEY   && !process.env.OPENROUTER_API_KEY.endsWith('...'),
    anthropic:  !!process.env.ANTHROPIC_API_KEY    && !process.env.ANTHROPIC_API_KEY.endsWith('...'),
  }

  return NextResponse.json({
    usuario: {
      nombre: `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim() || 'Administrador',
      email:  user?.emailAddresses[0]?.emailAddress ?? '',
    },
    integraciones,
    config,
    tablaExiste,
  })
}

// PATCH — actualiza valores de configuración
export async function PATCH(request: Request) {
  if (!await verificarAdmin()) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  const body    = await request.json()
  const supabase = createAdminClient()
  const filas    = Object.entries(body).map(([clave, valor]) => ({ clave, valor: String(valor) }))

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any)
      .from('configuracion')
      .upsert(filas, { onConflict: 'clave' })
    if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  } catch {
    return NextResponse.json(
      { error: 'La tabla configuracion no existe. Créala en Supabase primero.' },
      { status: 500 },
    )
  }

  return NextResponse.json({ ok: true })
}
