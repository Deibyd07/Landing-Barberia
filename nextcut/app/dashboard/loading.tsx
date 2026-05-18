import { Skeleton } from '@/components/ui/skeleton'

// Skeleton del panel de resumen: métricas + sección inferior
export default function Loading() {
  return (
    <div>
      {/* Cabecera */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:32 }}>
        <div>
          <Skeleton className="h-7 w-52 mb-2 bg-white/5" />
          <Skeleton className="h-4 w-36 bg-white/5" />
        </div>
        <Skeleton className="h-9 w-36 bg-white/5 rounded-lg" />
      </div>

      {/* Grid de métricas */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:16, marginBottom:28 }}>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:14, padding:'20px 22px' }}>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:14 }}>
              <Skeleton className="h-3 w-28 bg-white/5" />
              <Skeleton className="h-8 w-8 rounded-lg bg-white/5" />
            </div>
            <Skeleton className="h-8 w-20 bg-white/5" />
          </div>
        ))}
      </div>

      {/* Sección inferior */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
        <div style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:14, padding:20 }}>
          <Skeleton className="h-4 w-24 mb-4 bg-white/5" />
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full mb-2 bg-white/5 rounded-lg" />
          ))}
        </div>
        <div style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:14, padding:20 }}>
          <Skeleton className="h-4 w-32 mb-4 bg-white/5" />
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full mb-2 bg-white/5 rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  )
}
