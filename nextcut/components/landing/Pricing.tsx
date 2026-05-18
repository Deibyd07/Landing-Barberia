import { Sparkle, CheckCircle } from '@phosphor-icons/react/dist/ssr'

const plans = [
  {
    name:     'Starter',
    amount:   '49',
    desc:     'Todo lo que necesitas para automatizar tu agenda desde el primer día.',
    features: [
      'Chatbot de WhatsApp 24/7',
      'Agenda inteligente por barbero',
      'Recordatorios automáticos (24 h y 2 h)',
      'Confirmación y reprogramación online',
      'Panel de administración',
      'Soporte por email',
    ],
  },
  {
    name:     'Pro',
    amount:   '99',
    desc:     'La solución completa para barberías que quieren crecer con datos.',
    features: [
      'Todo lo de Starter',
      'Pagos online con Stripe',
      'Cobro de señal en la reserva',
      'Reportes de ocupación y rendimiento',
      'Servicios más vendidos y horas pico',
      'Integraciones con Google Calendar y CRM',
      'Soporte prioritario por WhatsApp',
    ],
    featured: true,
    badge:    'Más popular',
  },
  {
    name:     'Scale',
    amount:   '199',
    desc:     'Para grupos y cadenas con varias sedes que necesitan escalar.',
    features: [
      'Todo lo de Pro',
      'Múltiples sedes en un solo panel',
      'Gestión centralizada de equipos',
      'Reportes por sede y por barbero',
      'API y webhooks personalizados',
      'Onboarding dedicado',
      'Soporte prioritario 24/7',
    ],
  },
]

export default function Pricing() {
  return (
    <section id="pricing" className="pricing section">
      <div className="container">
        <div className="section-header" data-animate="fade-up">
          <span className="section-tag">
            <Sparkle size={16} weight="fill" /> Planes
          </span>
          <h2 className="section-title">
            Elige el plan para tu <span className="text-gradient">barbería</span>
          </h2>
          <p className="section-desc">
            14 días gratis en todos los planes. Sin permanencia. Cancela cuando quieras.
          </p>
        </div>

        <div className="pricing-grid">
          {plans.map((plan, i) => (
            <div
              key={plan.name}
              className={`pricing-card${plan.featured ? ' featured' : ''}`}
              data-animate="fade-up"
              data-delay={String(i * 120)}
            >
              {plan.badge && (
                <div className="pricing-badge">{plan.badge}</div>
              )}

              <p className="pricing-plan">{plan.name}</p>

              <div className="pricing-price">
                <span className="pricing-currency">€</span>
                <span className="pricing-amount">{plan.amount}</span>
                <span className="pricing-period">/mes</span>
              </div>

              <p className="pricing-desc">{plan.desc}</p>
              <hr className="pricing-divider" />

              <ul className="pricing-features">
                {plan.features.map((f) => (
                  <li key={f}>
                    <CheckCircle size={16} weight="fill" />
                    {f}
                  </li>
                ))}
              </ul>

              <div className="pricing-cta">
                <a
                  href="#contact"
                  className={`btn${plan.featured ? ' btn-primary btn-glow' : ' btn-outline'}`}
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  Empieza 14 días gratis
                </a>
                <p className="pricing-note">Sin tarjeta de crédito</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
