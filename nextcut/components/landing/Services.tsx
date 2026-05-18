import {
  Sparkle, Robot, CalendarCheck, BellRinging,
  CreditCard, ChartLineUp, Plug, CheckCircle, ArrowRight,
} from '@phosphor-icons/react/dist/ssr'

const services = [
  {
    icon:     <Robot size={32} />,
    badge:    'Atiende 24/7',
    name:     'Chatbot 24/7',
    desc:     'Responde y agenda citas sin que tu equipo intervenga.',
    includes: ['WhatsApp y web', 'Respuestas al instante', 'Datos del cliente guardados'],
  },
  {
    icon:     <CalendarCheck size={32} />,
    badge:    'En 3 pasos',
    name:     'Agenda inteligente',
    desc:     'El cliente elige servicio, barbero y hora en segundos.',
    includes: ['Horarios por barbero', 'Duración por servicio', 'Confirmación automática'],
    featured: true,
    popular:  'Más solicitado',
  },
  {
    icon:     <BellRinging size={32} />,
    badge:    'Menos ausencias',
    name:     'Recordatorios automáticos',
    desc:     'Reduce faltas y reprograma sin llamadas.',
    includes: ['Recordatorios 24 h y 2 h', 'Confirmar o reprogramar', 'Lista de espera automática'],
  },
  {
    icon:     <CreditCard size={32} />,
    badge:    'Cobro de señal',
    name:     'Pagos de señal',
    desc:     'Asegura la cita con un pago simple.',
    includes: ['Links de pago', 'Políticas visibles', 'Menos cancelaciones'],
  },
  {
    icon:     <ChartLineUp size={32} />,
    badge:    'Métricas claras',
    name:     'Reportes simples',
    desc:     'Ve qué servicios y horarios venden más.',
    includes: ['Ocupación por día', 'Servicios más vendidos', 'Rendimiento por barbero'],
  },
  {
    icon:     <Plug size={32} />,
    badge:    'Integraciones',
    name:     'Conecta lo que ya usas',
    desc:     'Sincroniza con calendarios y herramientas.',
    includes: ['Google Calendar', 'CRM o POS', 'Webhooks y API'],
  },
]

export default function Services() {
  return (
    <section id="services" className="services section">
      <div className="container">
        <div className="section-header" data-animate="fade-up">
          <span className="section-tag">
            <Sparkle size={16} weight="fill" /> Funcionalidades
          </span>
          <h2 className="section-title">
            Automatiza tu agenda en <span className="text-gradient">minutos</span>
          </h2>
          <p className="section-desc">
            Tu barbería recibe reservas, confirma citas y mide resultados sin llamadas.
          </p>
        </div>

        <div className="services-grid">
          {services.map((s, i) => (
            <div
              key={s.name}
              className={`service-card${s.featured ? ' featured' : ''}`}
              data-animate="fade-up"
              data-delay={String(i * 100)}
            >
              {s.popular && <div className="service-popular">{s.popular}</div>}
              <div className="service-icon">{s.icon}</div>
              <div className="service-price">{s.badge}</div>
              <h3 className="service-name">{s.name}</h3>
              <p className="service-desc">{s.desc}</p>
              <ul className="service-includes">
                {s.includes.map((item) => (
                  <li key={item}>
                    <CheckCircle size={16} weight="fill" /> {item}
                  </li>
                ))}
              </ul>
              <a href="#contact" className="service-book">
                Agenda tu cita <ArrowRight size={16} />
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
