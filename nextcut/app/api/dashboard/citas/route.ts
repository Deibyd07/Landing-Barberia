import { NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { createAdminClient } from '@/lib/supabase/admin'
import type { CitaEstado } from '@/lib/types/database'

async function verificarAdmin() {
  const { userId } = await auth()
  return !!userId
}

// GET — lista todas las citas con joins y filtros opcionales
export async function GET(request: Request) {
  if (!await verificarAdmin()) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const barberiaId = searchParams.get('barberia_id')
  const clienteId  = searchParams.get('cliente_id')
  const estado     = searchParams.get('estado')
  const fecha      = searchParams.get('fecha')       // YYYY-MM-DD
  const pagina     = parseInt(searchParams.get('pagina')  ?? '1')
  const limite     = parseInt(searchParams.get('limite')  ?? '20')

  const supabase = createAdminClient()

  let query = supabase
    .from('citas')
    .select(`
      id, inicia_en, estado, estado_pago, creado_en,
      barberia:barberias(id, nombre),
      cliente:clientes(id, nombre, telefono),
      barbero:barberos(id, nombre),
      servicio:servicios(id, nombre, duracion_min, precio)
    `, { count: 'exact' })
    .order('inicia_en', { ascending: false })
    .range((pagina - 1) * limite, pagina * limite - 1)

  if (barberiaId) query = query.eq('barberia_id', barberiaId)
  if (clienteId)  query = query.eq('cliente_id',  clienteId)
  if (estado)     query = query.eq('estado', estado as CitaEstado)
  if (fecha) {
    // Rango UTC del día completo
    query = query
      .gte('inicia_en', `${fecha}T00:00:00.000Z`)
      .lte('inicia_en', `${fecha}T23:59:59.999Z`)
  }

  const { data, error, count } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ citas: data ?? [], total: count ?? 0 })
}

// PATCH — actualiza el estado de una cita (cancelar / completar)
export async function PATCH(request: Request) {
  if (!await verificarAdmin()) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'ID requerido' }, { status: 400 })

  const body = await request.json()
  const supabase = createAdminClient()

  const { error } = await supabase
    .from('citas')
    .update({ estado: body.estado as CitaEstado })
    .eq('id', id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
