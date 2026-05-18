import type { Metadata } from 'next'
import { Fraunces, Manrope } from 'next/font/google'
import { Providers } from '@/components/providers'
import './globals.css'

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
  axes: ['opsz'],
})

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Next Cut Agency — Chatbot y automatización para barberías',
  description:
    'Chatbot de agendamiento para barberías. Automatiza citas 24/7, reduce ausencias y mejora el flujo de trabajo con recordatorios e integraciones.',
  keywords:
    'barberías, chatbot, agendamiento, citas, automatización, WhatsApp, recordatorios, pagos online',
  icons: {
    icon: '/favicon.svg',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es" className={`${fraunces.variable} ${manrope.variable}`}>
      <body>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}
