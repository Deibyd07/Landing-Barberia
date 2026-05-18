import { NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { createAdminClient } from '@/lib/supabase/admin'

async function verificarAdmin() {
  const { userId } = await auth()
  return !!userId
}

// GET — lista barberos con join a barberias
// ?barberia_id=xxx  → filtra por barbería
// ?q=texto          → busca por nombre (ilike)
// Sin parámetros    → devuelve todos
export async function GET(request: Request) {
  if (!await verificarAdmin()) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const barberiaId = searchParams.get('barberia_id')
  const q          = searchParams.get('q')

  const supabase = createAdminClient()
  let query = supabase
    .from('barberos')
    .select('*, barberia:barberias(id, nombre)')
    .order('nombre')

  if (barberiaId) query = query.eq('barberia_id', barberiaId)
  if (q)         query = query.ilike('nombre', `%${q}%`)

  const { data, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

// POST — crear barbero
export async function POST(request: Request) {
  if (!await verificarAdmin()) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const body = await request.json()
  const supabase = createAdminClient()
  const { data, error } = await supabase.from('barberos').insert(body).select().single()

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json(data, { status: 201 })
}

// PATCH — editar barbero (?id=xxx)
export async function PATCH(request: Request) {
  if (!await verificarAdmin()) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'Falta id' }, { status: 400 })

  const body = await request.json()
  const supabase = createAdminClient()
  const { data, error } = await supabase.from('barberos').update(body).eq('id', id).select().single()

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json(data)
}

// DELETE — eliminar barbero (?id=xxx)
export async function DELETE(request: Request) {
  if (!await verificarAdmin()) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'Falta id' }, { status: 400 })

  const supabase = createAdminClient()
  const { error } = await supabase.from('barberos').delete().eq('id', id)

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ ok: true })
}
