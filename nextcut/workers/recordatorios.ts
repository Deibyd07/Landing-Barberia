// workers/recordatorios.ts
// Script standalone para procesar la cola de recordatorios de WhatsApp.
//
// Uso:
//   npm run worker          ← desde la carpeta nextcut/
//
// IMPORTANTE — orden de carga:
//   1. dotenv.config() debe correr ANTES de que cualquier otro módulo se importe,
//      porque getRedis() (lib/redis.ts) lee UPSTASH_REDIS_HOST al inicializarse.
//   2. tsx compila a CommonJS (package.json sin "type":"module"), así que esbuild
//      convierte los `import` a `require()` en el mismo orden del fuente —
//      no los agrupa al principio como haría tsc. El patrón funciona correctamente.

// ── Paso 1: cargar variables de entorno ───────────────────────────────────────
import * as dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })  // tiene prioridad si existe
dotenv.config({ path: '.env' })        // fallback (no sobreescribe vars ya cargadas)

// ── Paso 2: imports que usan process.env (ya cargado en el paso anterior) ────
import { iniciarWorker } from '@/lib/recordatorios/jobs'

// ─────────────────────────────────────────────────────────────────────────────

console.log('[Worker] Iniciando worker de recordatorios...')
const redisUrl = process.env.REDIS_URL ?? process.env.UPSTASH_REDIS_HOST ?? '(no definido)'
console.log(`[Worker] Redis: ${redisUrl.replace(/:\/\/.*@/, '://***@')}`)

const worker = iniciarWorker()

worker.on('ready', () => {
  console.log('[Worker] ✅ Listo — escuchando la cola "recordatorios"')
})

worker.on('failed', (job, err) => {
  console.error(`[Worker] ❌ Job ${job?.id ?? 'desconocido'} fallido:`, err.message)
})

// Cierre limpio al recibir señal del proceso (Ctrl+C, SIGTERM de Docker/PM2)
async function cerrar(señal: string) {
  console.log(`[Worker] ${señal} recibido — cerrando worker...`)
  await worker.close()
  process.exit(0)
}

process.on('SIGTERM', () => cerrar('SIGTERM'))
process.on('SIGINT',  () => cerrar('SIGINT'))
