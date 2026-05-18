'use client'

import { useState, type FormEvent } from 'react'
import {
  EnvelopeSimple, WhatsappLogo, Phone, Envelope, MapPin, PaperPlaneTilt, CheckCircle,
} from '@phosphor-icons/react'

export default function Contact() {
  const [sending,  setSending]  = useState(false)
  const [success,  setSuccess]  = useState(false)

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSending(true)
    setTimeout(() => {
      setSending(false)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 4000)
      ;(e.target as HTMLFormElement).reset()
    }, 1200)
  }

  return (
    <section id="contact" className="contact section">
      <div className="container">
        <div className="contact-grid">

          {/* Info */}
          <div className="contact-info" data-animate="slide-right">
            <span className="section-tag">
              <EnvelopeSimple size={16} /> Contacto
            </span>
            <h2 className="section-title">
              Agenda tu <span className="text-gradient">cita</span>
            </h2>
            <p className="contact-desc">
              Cuéntanos sobre tu barbería y te mostramos el chatbot en vivo.
              Ajustamos la configuración a tu equipo y flujo actual.
            </p>

            <div className="contact-methods">
              <a
                href="https://wa.me/34600123456?text=Hola%2C%20quiero%20agendar%20una%20cita"
                target="_blank"
                rel="noopener noreferrer"
                className="contact-method"
              >
                <div className="contact-method-icon whatsapp-bg"><WhatsappLogo size={22} /></div>
                <div><h4>WhatsApp</h4><p>+34 600 123 456</p></div>
              </a>

              <a href="tel:+34600123456" className="contact-method">
                <div className="contact-method-icon"><Phone size={22} /></div>
                <div><h4>Teléfono</h4><p>+34 600 123 456</p></div>
              </a>

              <a href="mailto:hola@nextcutagency.com" className="contact-method">
                <div className="contact-method-icon"><Envelope size={22} /></div>
                <div><h4>Email</h4><p>hola@nextcutagency.com</p></div>
              </a>

              <div className="contact-method">
                <div className="contact-method-icon"><MapPin size={22} /></div>
                <div><h4>Cobertura</h4><p>Atención remota en España y LATAM</p></div>
              </div>
            </div>
          </div>

          {/* Formulario */}
          <div className="contact-form-wrapper" data-animate="slide-left">
            {!success ? (
              <form className="contact-form" onSubmit={handleSubmit}>
                <h3 className="form-title">Agenda tu cita</h3>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="contactName">Nombre y cargo</label>
                    <input type="text" id="contactName" placeholder="Tu nombre" required />
                  </div>
                  <div className="form-group">
                    <label htmlFor="contactPhone">WhatsApp</label>
                    <input type="tel" id="contactPhone" placeholder="+34 600 123 456" />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="contactEmail">Email</label>
                  <input type="email" id="contactEmail" placeholder="tu@email.com" required />
                </div>

                <div className="form-group">
                  <label htmlFor="contactService">Interés principal</label>
                  <select id="contactService">
                    <option value="">Selecciona una opción</option>
                    <option value="chatbot">Chatbot y automatización</option>
                    <option value="migracion">Migrar agenda actual</option>
                    <option value="recordatorios">Recordatorios y pagos</option>
                    <option value="integraciones">Integraciones</option>
                    <option value="otro">Otro / Consulta general</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="contactMessage">Mensaje</label>
                  <textarea
                    id="contactMessage"
                    rows={4}
                    placeholder="Cuéntanos cuántos barberos tienes y qué herramientas usas..."
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary btn-glow form-submit" disabled={sending}>
                  {sending ? (
                    'Enviando solicitud...'
                  ) : (
                    <><PaperPlaneTilt size={18} /> Agendar</>
                  )}
                </button>
              </form>
            ) : (
              <div className="contact-form form-success show" style={{ display: 'block' }}>
                <CheckCircle size={40} style={{ margin: '0 auto 0.5rem', display: 'block' }} />
                <p>¡Gracias! Te contactaremos para agendar la cita.</p>
              </div>
            )}
          </div>

        </div>
      </div>
    </section>
  )
}
