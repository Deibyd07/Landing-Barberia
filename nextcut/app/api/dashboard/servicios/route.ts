import { NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { createAdminClient } from '@/lib/supabase/admin'

async function verificarAdmin() {
  const { userId } = await auth()
  return !!userId
}

// GET — lista servicios de una barbería (?barberia_id=xxx)
export async function GET(request: Request) {
  if (!await verificarAdmin()) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const barberiaId = searchParams.get('barberia_id')
  if (!barberiaId) return NextResponse.json({ error: 'Falta barberia_id' }, { status: 400 })

  const supabase = createAdminClient()
  const { data, error } = await supabase.from('servicios').select('*').eq('barberia_id', barberiaId)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

// POST — crear servicio
export async function POST(request: Request) {
  if (!await verificarAdmin()) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const body = await request.json()
  const supabase = createAdminClient()
  const { data, error } = await supabase.from('servicios').insert(body).select().single()

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json(data, { status: 201 })
}

// PATCH — editar servicio (?id=xxx)
export async function PATCH(request: Request) {
  if (!await verificarAdmin()) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'Falta id' }, { status: 400 })

  const body = await request.json()
  const supabase = createAdminClient()
  const { data, error } = await supabase.from('servicios').update(body).eq('id', id).select().single()

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json(data)
}

// DELETE — eliminar servicio (?id=xxx)
export async function DELETE(request: Request) {
  if (!await verificarAdmin()) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'Falta id' }, { status: 400 })

  const supabase = createAdminClient()
  const { error } = await supabase.from('servicios').delete().eq('id', id)

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ ok: true })
}
