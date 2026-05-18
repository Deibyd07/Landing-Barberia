import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { enviarEmailNuevaBarberia } from '@/lib/emails/nueva-barberia'
import type { BarberiaPlan } from '@/lib/types/database'

function generarSlug(texto: string) {
  return texto.toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

const PLANES_VALIDOS: BarberiaPlan[] = ['starter', 'pro', 'scale']

export async function POST(request: Request) {
  const body = await request.json()
  const { nombre, responsable, email, telefono, ciudad, plan } = body

  // Validación básica
  if (!nombre?.trim() || !email?.trim() || !telefono?.trim() || !plan) {
    return NextResponse.json({ error: 'Faltan campos obligatorios.' }, { status: 400 })
  }
  if (!PLANES_VALIDOS.includes(plan)) {
    return NextResponse.json({ error: 'Plan no válido.' }, { status: 400 })
  }

  const supabase = createAdminClient()

  // Slug único: base + timestamp en base36
  const slug = `${generarSlug(nombre) || 'barberia'}-${Date.now().toString(36)}`

  const { data, error } = await supabase
    .from('barberias')
    .insert({
      nombre:             nombre.trim(),
      slug,
      numero_whatsapp:    telefono.trim(),
      propietario_id:     email.trim(),   // se actualiza cuando el dueño crea su cuenta
      stripe_customer_id: null,
      stripe_connect_id:  null,
      estado_suscripcion: 'trial',
      plan:               plan as BarberiaPlan,
      modo_pago:          'ninguno',
      tipo_deposito:      null,
      monto_deposito:     null,
      esta_activo:        false,          // el admin la activa desde el dashboard
    })
    .select('id')
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }

  // Notificación al admin por email (no bloquea si Resend no está configurado)
  try {
    await enviarEmailNuevaBarberia({ nombre, responsable, email, telefono, ciudad, plan })
  } catch { /* continuar sin email */ }

  return NextResponse.json({ success: true, id: data.id })
}
