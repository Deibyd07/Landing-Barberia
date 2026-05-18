import { NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { createAdminClient } from '@/lib/supabase/admin'

async function verificarAdmin() {
  const { userId } = await auth()
  return !!userId
}

const PRECIOS: Record<string, number> = { starter: 49, pro: 99, scale: 199 }

// Genera array de los últimos N meses { clave: 'YYYY-MM', mes: 'ene', total: 0 }
function plantillaMeses(n: number) {
  const ahora = new Date()
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(ahora.getFullYear(), ahora.getMonth() - (n - 1 - i), 1)
    return {
      clave: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      mes:   d.toLocaleDateString('es-ES', { month: 'short' }),
      total: 0,
    }
  })
}

export async function GET() {
  if (!await verificarAdmin()) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  const supabase   = createAdminClient()
  const ahora      = new Date()
  const hace6Meses = new Date(ahora.getFullYear(), ahora.getMonth() - 6, 1).toISOString()
  const inicioMes  = new Date(ahora.getFullYear(), ahora.getMonth(), 1).toISOString()
  const finMes     = new Date(ahora.getFullYear(), ahora.getMonth() + 1, 0, 23, 59, 59).toISOString()

  const [
    { data: barberias },
    { data: citas },
    { data: citasMes },
    { data: suscripciones },
  ] = await Promise.all([
    supabase.from('barberias').select('creado_en').gte('creado_en', hace6Meses),
    supabase.from('citas').select('inicia_en').gte('inicia_en', hace6Meses),
    supabase.from('citas').select('barberia_id').gte('inicia_en', inicioMes).lte('inicia_en', finMes),
    supabase.from('suscripciones')
      .select('barberia_id, plan, barberia:barberias(nombre)')
      .eq('estado', 'activa'),
  ])

  // Barberías dadas de alta por mes
  const barberiasMeses = plantillaMeses(6)
  for (const b of barberias ?? []) {
    const clave = b.creado_en.slice(0, 7)
    const slot  = barberiasMeses.find(m => m.clave === clave)
    if (slot) slot.total++
  }

  // Citas por mes
  const citasMeses = plantillaMeses(6)
  for (const c of citas ?? []) {
    const clave = c.inicia_en.slice(0, 7)
    const slot  = citasMeses.find(m => m.clave === clave)
    if (slot) slot.total++
  }

  // Top barberías por citas este mes
  const contadorCitas: Record<string, number> = {}
  for (const c of citasMes ?? []) {
    contadorCitas[c.barberia_id] = (contadorCitas[c.barberia_id] || 0) + 1
  }
  const idsTop = Object.keys(contadorCitas)
  let nombresBarberias: { id: string; nombre: string }[] = []
  if (idsTop.length > 0) {
    const { data } = await supabase.from('barberias').select('id, nombre').in('id', idsTop)
    nombresBarberias = data ?? []
  }
  const topCitas = Object.entries(contadorCitas)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([id, total]) => ({
      nombre: nombresBarberias.find(b => b.id === id)?.nombre ?? '—',
      total,
    }))

  // Top barberías por ingresos (suscripciones activas)
  const ingresosPor: Record<string, { nombre: string; ingresos: number }> = {}
  for (const s of suscripciones ?? []) {
    const nombre = (s as unknown as { barberia: { nombre: string } | null }).barberia?.nombre ?? '—'
    if (!ingresosPor[s.barberia_id]) {
      ingresosPor[s.barberia_id] = { nombre, ingresos: 0 }
    }
    ingresosPor[s.barberia_id].ingresos += PRECIOS[s.plan] ?? 0
  }
  const topIngresos = Object.values(ingresosPor)
    .sort((a, b) => b.ingresos - a.ingresos)
    .slice(0, 5)

  return NextResponse.json({
    barberias_por_mes: barberiasMeses.map(({ mes, total }) => ({ mes, total })),
    citas_por_mes:     citasMeses.map(({ mes, total }) => ({ mes, total })),
    top_citas:         topCitas,
    top_ingresos:      topIngresos,
  })
}
