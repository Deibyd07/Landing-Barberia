import { NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { createAdminClient } from '@/lib/supabase/admin'

async function verificarAdmin() {
  const { userId } = await auth()
  return !!userId
}

// GET — detalle completo de una barbería: info + barberos + servicios + citas recientes
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  if (!await verificarAdmin()) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  const supabase = createAdminClient()
  const { id } = params

  const [
    { data: barberia },
    { data: barberos },
    { data: servicios },
    { data: citas },
    { data: suscripcion },
  ] = await Promise.all([
    supabase.from('barberias').select('*').eq('id', id).single(),
    supabase.from('barberos').select('*').eq('barberia_id', id),
    supabase.from('servicios').select('*').eq('barberia_id', id),
    supabase.from('citas')
      .select('*, barbero:barberos(nombre), servicio:servicios(nombre), cliente:clientes(nombre, telefono)')
      .eq('barberia_id', id)
      .order('inicia_en', { ascending: false })
      .limit(20),
    supabase.from('suscripciones').select('*').eq('barberia_id', id).order('creado_en', { ascending: false }).limit(1).maybeSingle(),
  ])

  if (!barberia) return NextResponse.json({ error: 'Barbería no encontrada' }, { status: 404 })

  return NextResponse.json({ barberia, barberos, servicios, citas, suscripcion })
}

// PATCH — actualizar datos de una barbería
export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  if (!await verificarAdmin()) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  const body = await request.json()
  const supabase = createAdminClient()

  const { data, error } = await supabase
    .from('barberias')
    .update(body)
    .eq('id', params.id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json(data)
}

// DELETE — eliminar barbería (y sus datos relacionados por CASCADE en SQL)
export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  if (!await verificarAdmin()) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  const supabase = createAdminClient()
  const { error } = await supabase.from('barberias').delete().eq('id', params.id)

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ ok: true })
}
