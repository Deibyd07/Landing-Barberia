import { Skeleton } from '@/components/ui/skeleton'

// Skeleton de reportes: cards de gráficas
export default function Loading() {
  return (
    <div>
      <div style={{ marginBottom:24 }}>
        <Skeleton className="h-7 w-28 mb-2 bg-white/5" />
        <Skeleton className="h-4 w-48 bg-white/5" />
      </div>

      {/* Grid de gráficas */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:14, padding:20 }}>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:20 }}>
              <Skeleton className="h-8 w-8 rounded-lg bg-white/5" />
              <div>
                <Skeleton className="h-4 w-40 mb-1 bg-white/5" />
                <Skeleton className="h-3 w-28 bg-white/5" />
              </div>
            </div>
            {/* Barras de gráfica simuladas */}
            <div style={{ display:'flex', alignItems:'flex-end', gap:8, height:120, padding:'0 4px' }}>
              {Array.from({ length: 6 }).map((_, j) => (
                <Skeleton
                  key={j}
                  className="flex-1 bg-white/5 rounded-t-sm"
                  style={{ height: `${30 + Math.random() * 70}%` }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
