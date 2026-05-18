import {
  InstagramLogo, FacebookLogo, TiktokLogo, WhatsappLogo,
  Phone, Envelope, MapPin,
} from '@phosphor-icons/react/dist/ssr'
import { LogoCircular } from '@/components/ui/logo-circular'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">

        <div className="footer-grid">

          {/* Marca */}
          <div className="footer-brand">
            <LogoCircular size={90} />
            <p className="footer-desc">
              Chatbot de citas para barberías. Automatiza tu agenda, reduce ausencias y crece con datos.
            </p>
            <div className="social-links">
              <a href="#" className="social-link" aria-label="Instagram"><InstagramLogo size={18} /></a>
              <a href="#" className="social-link" aria-label="Facebook"><FacebookLogo size={18} /></a>
              <a href="#" className="social-link" aria-label="TikTok"><TiktokLogo size={18} /></a>
              <a
                href="https://wa.me/34600123456"
                className="social-link"
                aria-label="WhatsApp"
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsappLogo size={18} />
              </a>
            </div>
          </div>

          {/* Navegación */}
          <div className="footer-links-col">
            <h4>Navegación</h4>
            <ul>
              <li><a href="#hero">Inicio</a></li>
              <li><a href="#about">Solución</a></li>
              <li><a href="#services">Funcionalidades</a></li>
              <li><a href="#pricing">Precios</a></li>
            </ul>
          </div>

          {/* Funcionalidades */}
          <div className="footer-links-col">
            <h4>Funcionalidades</h4>
            <ul>
              <li><a href="#services">Chatbot 24/7</a></li>
              <li><a href="#services">Agenda inteligente</a></li>
              <li><a href="#services">Recordatorios</a></li>
              <li><a href="#services">Reportes</a></li>
            </ul>
          </div>

          {/* Contacto */}
          <div className="footer-links-col">
            <h4>Contacto</h4>
            <ul>
              <li>
                <a href="tel:+34600123456">
                  <Phone size={14} /> +34 600 123 456
                </a>
              </li>
              <li>
                <a href="mailto:hola@nextcutagency.com">
                  <Envelope size={14} /> hola@nextcutagency.com
                </a>
              </li>
              <li>
                <a href="#location">
                  <MapPin size={14} /> Atención remota España y LATAM
                </a>
              </li>
            </ul>
          </div>

        </div>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} Next Cut Agency. Todos los derechos reservados.</p>
        </div>
      </div>

    </footer>
  )
}
