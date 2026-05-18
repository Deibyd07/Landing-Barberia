import { NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { createAdminClient } from '@/lib/supabase/admin'

async function verificarAdmin() {
  const { userId } = await auth()
  return !!userId
}

// POST — alterna el estado activo/pausado de una barbería
export async function POST(_req: Request, { params }: { params: { id: string } }) {
  if (!await verificarAdmin()) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  const supabase = createAdminClient()

  // Leer estado actual
  const { data: barberia } = await supabase
    .from('barberias')
    .select('esta_activo, estado_suscripcion')
    .eq('id', params.id)
    .single()

  if (!barberia) return NextResponse.json({ error: 'Barbería no encontrada' }, { status: 404 })

  // Alternar
  const nuevoEstado = !barberia.esta_activo
  const { data, error } = await supabase
    .from('barberias')
    .update({
      esta_activo:        nuevoEstado,
      estado_suscripcion: nuevoEstado ? 'activa' : 'pausada',
    })
    .eq('id', params.id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json(data)
}
