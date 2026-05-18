import { NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { createAdminClient } from '@/lib/supabase/admin'

async function verificarAdmin() {
  const { userId } = await auth()
  return !!userId
}

// GET — lista todos los clientes con barbería, conteo de citas y última cita
export async function GET(request: Request) {
  if (!await verificarAdmin()) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const busqueda   = searchParams.get('q')           ?? ''
  const barberiaId = searchParams.get('barberia_id') ?? ''
  const pagina     = parseInt(searchParams.get('pagina') ?? '1')
  const limite     = parseInt(searchParams.get('limite') ?? '20')

  const supabase = createAdminClient()

  let query = supabase
    .from('clientes')
    .select(`
      id, nombre, telefono, consentimiento_gdpr, consentimiento_en, creado_en, barberia_id,
      barberia:barberias(id, nombre)
    `, { count: 'exact' })
    .order('creado_en', { ascending: false })
    .range((pagina - 1) * limite, pagina * limite - 1)

  if (barberiaId) query = query.eq('barberia_id', barberiaId)
  if (busqueda) {
    query = query.or(`nombre.ilike.%${busqueda}%,telefono.ilike.%${busqueda}%`)
  }

  const { data, error, count } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const clientes = data ?? []

  // Obtener conteo y última cita de cada cliente en paralelo
  const detalles = await Promise.all(
    clientes.map(async (c) => {
      const [{ count: totalCitas }, { data: ultimaCitaData }] = await Promise.all([
        supabase
          .from('citas')
          .select('*', { count: 'exact', head: true })
          .eq('cliente_id', c.id),
        supabase
          .from('citas')
          .select('inicia_en, estado')
          .eq('cliente_id', c.id)
          .order('inicia_en', { ascending: false })
          .limit(1)
          .single(),
      ])
      return {
        ...c,
        total_citas: totalCitas ?? 0,
        ultima_cita: ultimaCitaData?.inicia_en ?? null,
      }
    }),
  )

  return NextResponse.json({ clientes: detalles, total: count ?? 0 })
}
