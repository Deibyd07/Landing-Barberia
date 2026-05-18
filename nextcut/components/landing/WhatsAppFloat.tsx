import { WhatsappLogo } from '@phosphor-icons/react/dist/ssr'

export default function WhatsAppFloat() {
  return (
    <a
      href="https://wa.me/34600123456?text=Hola%2C%20quiero%20agendar%20una%20cita"
      target="_blank"
      rel="noopener noreferrer"
      className="whatsapp-float"
      aria-label="Agenda tu cita por WhatsApp"
    >
      <WhatsappLogo size={28} weight="fill" />
      <span className="whatsapp-tooltip">Empieza gratis</span>
    </a>
  )
}
