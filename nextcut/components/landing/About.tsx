import Image from 'next/image'
import {
  Briefcase, Robot, ChatCircleText, InstagramLogo, Megaphone,
} from '@phosphor-icons/react/dist/ssr'

export default function About() {
  return (
    <section id="about" className="about section">
      <div className="container">
        <div className="about-grid">

          {/* Imagen */}
          <div className="about-image" data-animate="slide-right">
            <div className="about-img-wrapper">
              <Image
                src="/images/about.png"
                alt="Interior de la barbería"
                width={600}
                height={750}
                loading="lazy"
                style={{ width: '100%', height: 'auto', objectFit: 'cover', aspectRatio: '4/5' }}
              />
              <div className="about-img-badge">
                <span className="badge-number">8+</span>
                <span className="badge-text">Años</span>
              </div>
            </div>
          </div>

          {/* Contenido */}
          <div className="about-content" data-animate="slide-left">
            <span className="section-tag">
              <Briefcase size={16} /> Servicios
            </span>
            <h2 className="section-title">
              Servicios que impulsan tu{' '}
              <span className="text-gradient">barbería</span>
            </h2>
            <p className="about-text">
              Implementamos automatizaciones y contenido para que recibas más citas,
              respondas más rápido y mantengas tu agenda llena.
            </p>

            <div className="about-features">
              <div className="feature">
                <div className="feature-icon"><Robot size={22} /></div>
                <div>
                  <h4>Chatbot 24/7</h4>
                  <p>Atiende consultas y agenda citas en WhatsApp y web.</p>
                </div>
              </div>
              <div className="feature">
                <div className="feature-icon"><ChatCircleText size={22} /></div>
                <div>
                  <h4>Respuesta automatizada</h4>
                  <p>Resuelve preguntas frecuentes, precios y horarios al instante.</p>
                </div>
              </div>
              <div className="feature">
                <div className="feature-icon"><InstagramLogo size={22} /></div>
                <div>
                  <h4>Contenido para redes sociales</h4>
                  <p>Posts y copys listos para atraer y reactivar clientes.</p>
                </div>
              </div>
              <div className="feature">
                <div className="feature-icon"><Megaphone size={22} /></div>
                <div>
                  <h4>Campañas y seguimiento</h4>
                  <p>Recordatorios y mensajes de reactivación para llenar la agenda.</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}
