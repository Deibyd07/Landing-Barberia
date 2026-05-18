import { NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { createAdminClient } from '@/lib/supabase/admin'

// Verificar que la petición viene del admin
async function verificarAdmin() {
  const { userId } = await auth()
  return !!userId
}

// GET — lista todas las barberías con filtros opcionales
export async function GET(request: Request) {
  if (!await verificarAdmin()) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const estado = searchParams.get('estado')
  const plan   = searchParams.get('plan')

  const supabase = createAdminClient()
  let query = supabase.from('barberias').select('*').order('creado_en', { ascending: false })

  if (estado) query = query.eq('estado_suscripcion', estado as 'activa' | 'trial' | 'pausada' | 'cancelada')
  if (plan)   query = query.eq('plan', plan as 'starter' | 'pro' | 'scale')

  const { data, error } = await query

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

// POST — crear nueva barbería
export async function POST(request: Request) {
  if (!await verificarAdmin()) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  const body = await request.json()
  const supabase = createAdminClient()

  const { data, error } = await supabase
    .from('barberias')
    .insert(body)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json(data, { status: 201 })
}
