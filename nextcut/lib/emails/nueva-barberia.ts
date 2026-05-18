import { Resend } from 'resend'

export type DatosNuevaBarberia = {
  nombre:      string
  responsable: string
  email:       string
  telefono:    string
  ciudad:      string
  plan:        string
}

const PLAN_LABEL: Record<string, string> = {
  starter: 'Starter — 49 €/mes',
  pro:     'Pro — 99 €/mes',
  scale:   'Scale — 199 €/mes',
}

export async function enviarEmailNuevaBarberia(datos: DatosNuevaBarberia) {
  const adminEmail = process.env.RESEND_ADMIN_EMAIL
  if (!adminEmail || !process.env.RESEND_API_KEY) return

  // Se inicializa dentro de la función para que la API key se lea en runtime,
  // no en tiempo de compilación (evita fallos en el build sin variables de entorno).
  const resend = new Resend(process.env.RESEND_API_KEY)

  const filas = [
    ['Barbería',    datos.nombre],
    ['Responsable', datos.responsable],
    ['Email',       datos.email],
    ['Teléfono',    datos.telefono],
    ['Ciudad',      datos.ciudad],
    ['Plan',        PLAN_LABEL[datos.plan] ?? datos.plan],
  ]

  const dashboardUrl = process.env.NEXTAUTH_URL ?? 'http://localhost:3000'

  await resend.emails.send({
    from:    process.env.RESEND_FROM_EMAIL ?? 'Next Cut <noreply@resend.dev>',
    to:      adminEmail,
    subject: `Nueva barbería registrada: ${datos.nombre}`,
    html: `
<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#060609;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <div style="max-width:560px;margin:0 auto;padding:40px 24px;">

    <div style="background:linear-gradient(135deg,#dbb765,#f2d999);display:inline-block;border-radius:7px;padding:5px 14px;margin-bottom:28px;">
      <span style="color:#060609;font-size:11px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;">Next Cut Agency</span>
    </div>

    <h1 style="color:#fdfcf9;font-size:22px;font-weight:600;margin:0 0 8px;line-height:1.3;">
      Nueva solicitud de barbería
    </h1>
    <p style="color:rgba(253,252,249,0.4);font-size:14px;margin:0 0 28px;">
      Pendiente de activación en el dashboard.
    </p>

    <div style="background:#0a0a12;border:1px solid rgba(255,255,255,0.08);border-radius:12px;overflow:hidden;margin-bottom:28px;">
      ${filas.map(([k, v], i) => `
        <div style="display:flex;align-items:center;padding:13px 18px;${i > 0 ? 'border-top:1px solid rgba(255,255,255,0.06);' : ''}">
          <span style="color:rgba(253,252,249,0.38);font-size:12.5px;min-width:120px;">${k}</span>
          <span style="color:#fdfcf9;font-size:12.5px;font-weight:600;">${v}</span>
        </div>
      `).join('')}
    </div>

    <a href="${dashboardUrl}/dashboard/barberias"
       style="display:inline-block;background:linear-gradient(135deg,#dbb765,#f2d999);color:#060609;font-size:13px;font-weight:700;padding:12px 24px;border-radius:8px;text-decoration:none;">
      Activar en el dashboard →
    </a>

    <p style="color:rgba(253,252,249,0.18);font-size:11px;margin:36px 0 0;">
      Next Cut Agency · Chatbot de agendamiento para barberías
    </p>
  </div>
</body>
</html>`,
  })
}
