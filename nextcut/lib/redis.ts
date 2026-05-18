// lib/redis.ts
// Cliente ioredis singleton para BullMQ y el worker de recordatorios.
//
// Modos de conexión soportados (en orden de prioridad):
//
//   1. Variables individuales de Upstash (UPSTASH_REDIS_HOST + PASSWORD + PORT)
//      → Conexión TLS explícita. Recomendado para producción con vars separadas.
//
//   2. REDIS_URL con protocolo rediss://  (más simple, un solo valor)
//      → rediss://default:TOKEN@HOST.upstash.io:6379
//      → ioredis detecta TLS automáticamente por el protocolo "rediss"
//
//   3. REDIS_URL con protocolo redis://   (desarrollo local sin TLS)
//      → redis://localhost:6379
//
// Configuración mínima para Upstash (añadir al .env):
//   REDIS_URL=rediss://default:TU_TOKEN@live-oriole-XXXXX.upstash.io:6379
//
// ⚠️  Este cliente se usa EXCLUSIVAMENTE para BullMQ (Queue + Worker).
//    Las sesiones del chatbot usan @upstash/redis HTTP en lib/chatbot/sesiones.ts

import IORedis from 'ioredis'

let instancia: IORedis | null = null

export function getRedis(): IORedis {
  if (!instancia) {
    if (process.env.UPSTASH_REDIS_HOST) {
      // Modo 1 — credenciales individuales de Upstash
      instancia = new IORedis({
        host:     process.env.UPSTASH_REDIS_HOST,
        port:     Number(process.env.UPSTASH_REDIS_PORT ?? 6379),
        password: process.env.UPSTASH_REDIS_PASSWORD,
        tls:      {},
        maxRetriesPerRequest: null,
        enableReadyCheck:     false,
        lazyConnect:          false,
      })
    } else {
      // Modo 2/3 — URL completa (rediss:// activa TLS automáticamente en ioredis)
      const url = process.env.REDIS_URL ?? 'redis://localhost:6379'
      instancia = new IORedis(url, {
        maxRetriesPerRequest: null,
        enableReadyCheck:     false,
        lazyConnect:          false,
      })
    }

    instancia.on('error', (err) => {
      console.error('[Redis/BullMQ] Error de conexión:', err.message)
    })
  }

  return instancia
}
