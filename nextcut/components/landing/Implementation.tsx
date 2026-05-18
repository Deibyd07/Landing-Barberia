import {
  RocketLaunch, ClipboardText, Headset, ShieldCheck,
} from '@phosphor-icons/react/dist/ssr'

export default function Implementation() {
  return (
    <section id="location" className="location section">
      <div className="container">
        <div className="location-grid">

          {/* Izquierda: cards de info */}
          <div className="location-info" data-animate="slide-right">
            <span className="section-tag">
              <RocketLaunch size={16} /> Implementación
            </span>
            <h2 className="section-title">
              Lanzamos tu chatbot en <span className="text-gradient">7 días</span>
            </h2>

            <div className="info-cards">
              <div className="info-card">
                <div className="info-icon"><ClipboardText size={24} /></div>
                <div>
                  <h4>Onboarding guiado</h4>
                  <p>Configuramos servicios, duraciones, horarios y barberos en una sola sesión.</p>
                </div>
              </div>
              <div className="info-card">
                <div className="info-icon"><Headset size={24} /></div>
                <div>
                  <h4>Acompañamiento</h4>
                  <p>Soporte por WhatsApp y email durante el lanzamiento y después.</p>
                </div>
              </div>
              <div className="info-card">
                <div className="info-icon"><ShieldCheck size={24} /></div>
                <div>
                  <h4>Seguridad y respaldo</h4>
                  <p>Datos cifrados, copias automáticas y acceso seguro para tu equipo.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Derecha: pasos */}
          <div className="location-panel" data-animate="slide-left">
            <div className="support-panel">
              <span className="support-tag">
                <RocketLaunch size={14} /> Puesta en marcha
              </span>
              <h3 className="support-title">En 4 pasos</h3>
              <ul className="support-steps">
                {[
                  { n: '1', title: 'Diagnóstico rápido',  body: 'Revisamos tu agenda actual y los servicios que ofreces.' },
                  { n: '2', title: 'Configuración',        body: 'Cargamos barberos, horarios, reglas y precios.' },
                  { n: '3', title: 'Integraciones',        body: 'Conectamos WhatsApp, calendarios y tus herramientas.' },
                  { n: '4', title: 'Lanzamiento',          body: 'Activamos el chatbot y medimos resultados desde el día uno.' },
                ].map(({ n, title, body }) => (
                  <li key={n}>
                    <span className="step-number">{n}</span>
                    <div>
                      <h4>{title}</h4>
                      <p>{body}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}
