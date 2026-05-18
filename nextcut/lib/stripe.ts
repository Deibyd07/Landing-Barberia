import Stripe from 'stripe'

/**
 * Cliente de Stripe inicializado con la clave secreta del servidor.
 * Sólo usar en Route Handlers y Server Actions, nunca en el cliente.
 *
 * Documentación: https://stripe.com/docs/api
 */
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20',
  typescript: true,
})

/**
 * Verifica la firma del webhook de Stripe y devuelve el evento parseado.
 * Lanza un error si la firma no es válida (posible intento de suplantación).
 *
 * @param payload  - Cuerpo crudo de la petición (Buffer o string)
 * @param signature - Cabecera stripe-signature de la petición
 */
export function construirEventoStripe(
  payload: string | Buffer,
  signature: string
): Stripe.Event {
  return stripe.webhooks.constructEvent(
    payload,
    signature,
    process.env.STRIPE_WEBHOOK_SECRET!
  )
}

/** Planes de suscripción con sus Price IDs de Stripe (configurar en el dashboard) */
export const PLANES_STRIPE: Record<'starter' | 'pro' | 'scale', string> = {
  starter: process.env.STRIPE_PRICE_STARTER ?? '',
  pro:     process.env.STRIPE_PRICE_PRO     ?? '',
  scale:   process.env.STRIPE_PRICE_SCALE   ?? '',
}
