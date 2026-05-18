import { Skeleton } from '@/components/ui/skeleton'

// Skeleton de suscripciones: métricas + tabla
export default function Loading() {
  return (
    <div>
      <div style={{ marginBottom:24 }}>
        <Skeleton className="h-7 w-40 mb-2 bg-white/5" />
        <Skeleton className="h-4 w-36 bg-white/5" />
      </div>

      {/* Mini métricas */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:14, marginBottom:24 }}>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:12, padding:'16px 18px' }}>
            <Skeleton className="h-3 w-16 mb-3 bg-white/5" />
            <Skeleton className="h-7 w-12 bg-white/5" />
          </div>
        ))}
      </div>

      {/* Filtros */}
      <div style={{ display:'flex', gap:10, marginBottom:16 }}>
        <Skeleton className="h-9 w-36 rounded-lg bg-white/5" />
        <Skeleton className="h-9 w-36 rounded-lg bg-white/5" />
      </div>

      {/* Tabla */}
      <div style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:14, overflow:'hidden' }}>
        <div style={{ padding:'11px 14px', borderBottom:'1px solid rgba(255,255,255,0.07)', display:'grid', gridTemplateColumns:'2fr 0.7fr 0.7fr 1fr 0.6fr', gap:8 }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-3 w-14 bg-white/5" />
          ))}
        </div>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} style={{ padding:'12px 14px', borderBottom:'1px solid rgba(255,255,255,0.04)', display:'grid', gridTemplateColumns:'2fr 0.7fr 0.7fr 1fr 0.6fr', gap:8, alignItems:'center' }}>
            <Skeleton className="h-4 w-32 bg-white/5" />
            <Skeleton className="h-5 w-14 rounded-md bg-white/5" />
            <Skeleton className="h-5 w-14 rounded-md bg-white/5" />
            <Skeleton className="h-4 w-24 bg-white/5" />
            <Skeleton className="h-4 w-20 bg-white/5" />
          </div>
        ))}
      </div>
    </div>
  )
}
