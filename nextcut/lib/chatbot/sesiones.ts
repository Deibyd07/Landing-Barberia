// lib/chatbot/sesiones.ts
// Gestión del historial de conversación por cliente en Redis.
//
// Usa @upstash/redis (cliente HTTP/REST) en lugar de ioredis TCP porque:
//   • Next.js ejecuta cada Route Handler en un entorno serverless/edge
//   • Las conexiones TCP persistentes (ioredis) causan ECONNREFUSED o agotamiento
//     de conexiones al escalar
//   • @upstash/redis es stateless: cada operación es una llamada HTTP sin estado
//
// Cada sesión expira automáticamente tras 24h de inactividad.

import { Redis } from '@upstash/redis'
import type OpenAI from 'openai'

export type MensajeChat = OpenAI.Chat.ChatCompletionMessageParam

// 24 horas en segundos — TTL de cada sesión
const TTL_SESION = 24 * 60 * 60

// Conservamos solo los últimos 10 mensajes para no inflar el contexto del modelo
const MAX_MENSAJES = 10

// ─────────────────────────────────────────────────────────────────────────────
// SINGLETON — @upstash/redis es stateless (HTTP), pero evitamos crear múltiples
// instancias del cliente por módulo (pequeña optimización de memoria).
// ─────────────────────────────────────────────────────────────────────────────

let _redis: Redis | null = null

function getUpstashRedis(): Redis {
  if (!_redis) {
    // El cliente HTTP de Upstash necesita la URL REST y el token.
    // Construimos la URL desde el mismo UPSTASH_REDIS_HOST que usa ioredis/BullMQ
    // para que solo haga falta un juego de credenciales.
    _redis = new Redis({
      url:   `https://${process.env.UPSTASH_REDIS_HOST}`,
      token: process.env.UPSTASH_REDIS_PASSWORD ?? '',
    })
  }
  return _redis
}

// ─────────────────────────────────────────────────────────────────────────────
// CLAVE — formato: chat:{barberia_id}:{telefono}
// ─────────────────────────────────────────────────────────────────────────────

function clave(telefonoCliente: string, barberiaId: string): string {
  return `chat:${barberiaId}:${telefonoCliente}`
}

// ─────────────────────────────────────────────────────────────────────────────
// API PÚBLICA
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Obtiene el historial de mensajes de una sesión activa.
 * Devuelve array vacío si la sesión no existe o ha expirado.
 *
 * @upstash/redis deserializa automáticamente el array JSON almacenado.
 */
export async function getSesion(
  telefonoCliente: string,
  barberiaId: string,
): Promise<MensajeChat[]> {
  const mensajes = await getUpstashRedis().get<MensajeChat[]>(
    clave(telefonoCliente, barberiaId),
  )
  return mensajes ?? []
}

/**
 * Persiste el historial actualizado, renovando el TTL de 24h.
 * Solo almacena los últimos MAX_MENSAJES para no crecer indefinidamente.
 *
 * @upstash/redis serializa automáticamente el array a JSON.
 */
export async function guardarSesion(
  telefonoCliente: string,
  barberiaId: string,
  mensajes: MensajeChat[],
): Promise<void> {
  const recorte = mensajes.slice(-MAX_MENSAJES)
  await getUpstashRedis().set(
    clave(telefonoCliente, barberiaId),
    recorte,
    { ex: TTL_SESION },
  )
}

/**
 * Elimina la sesión de Redis (útil en pruebas o al solicitar borrado de datos RGPD).
 */
export async function limpiarSesion(
  telefonoCliente: string,
  barberiaId: string,
): Promise<void> {
  await getUpstashRedis().del(clave(telefonoCliente, barberiaId))
}

// ─────────────────────────────────────────────────────────────────────────────
// ESTADO DE CANCELACIÓN DEL BARBERO — flujo de dos pasos
// Almacena la cita que el barbero quiere cancelar mientras espera su "sí".
// Clave: cancelacion:{barbero_id} — TTL: 5 minutos
// ─────────────────────────────────────────────────────────────────────────────

export type EstadoCancelacion = {
  citaId:          string
  iniciaEn:        string
  clienteNombre:   string | null
  clienteTelefono: string
  servicioNombre:  string
  motivo?:         string
}

const TTL_CANCELACION = 5 * 60  // 5 minutos en segundos

function claveCancelacion(barberoId: string): string {
  return `cancelacion:${barberoId}`
}

export async function guardarCancelacionPendiente(
  barberoId: string,
  estado: EstadoCancelacion,
): Promise<void> {
  await getUpstashRedis().set(claveCancelacion(barberoId), estado, { ex: TTL_CANCELACION })
}

export async function obtenerCancelacionPendiente(
  barberoId: string,
): Promise<EstadoCancelacion | null> {
  return getUpstashRedis().get<EstadoCancelacion>(claveCancelacion(barberoId))
}

export async function limpiarCancelacionPendiente(barberoId: string): Promise<void> {
  await getUpstashRedis().del(claveCancelacion(barberoId))
}
