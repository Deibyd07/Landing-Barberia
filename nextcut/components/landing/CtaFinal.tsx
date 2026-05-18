import { WhatsappLogo } from '@phosphor-icons/react/dist/ssr'

export default function CtaFinal() {
  return (
    <section className="cta-final section">
      <div className="container">
        <div className="cta-box" data-animate="fade-up">
          <div className="cta-content">
            <h2 className="cta-title">
              Activa tu chatbot de citas y gana <span className="text-gradient">tiempo</span>
            </h2>
            <p className="cta-text">
              Implementación rápida, soporte cercano y resultados medibles desde la primera semana.
            </p>
            <a href="#pricing" className="btn btn-primary btn-glow btn-large">
              Empieza 14 días gratis
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
