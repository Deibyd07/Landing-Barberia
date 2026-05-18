import { Skeleton } from '@/components/ui/skeleton'

// Skeleton de la lista de barberías
export default function Loading() {
  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
        <div>
          <Skeleton className="h-7 w-32 mb-2 bg-white/5" />
          <Skeleton className="h-4 w-48 bg-white/5" />
        </div>
        <Skeleton className="h-9 w-36 rounded-lg bg-white/5" />
      </div>

      {/* Filtros */}
      <div style={{ display:'flex', gap:10, marginBottom:20 }}>
        <Skeleton className="h-9 w-40 rounded-lg bg-white/5" />
        <Skeleton className="h-9 w-36 rounded-lg bg-white/5" />
      </div>

      {/* Tabla */}
      <div style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:14, overflow:'hidden' }}>
        <div style={{ padding:'11px 14px', borderBottom:'1px solid rgba(255,255,255,0.07)', display:'grid', gridTemplateColumns:'2fr 0.8fr 0.7fr 1fr 0.8fr 0.8fr', gap:8 }}>
          {['Barbería','Estado','Plan','WhatsApp','Alta','Acciones'].map(h => (
            <Skeleton key={h} className="h-3 w-14 bg-white/5" />
          ))}
        </div>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} style={{ padding:'14px', borderBottom:'1px solid rgba(255,255,255,0.04)', display:'grid', gridTemplateColumns:'2fr 0.8fr 0.7fr 1fr 0.8fr 0.8fr', gap:8, alignItems:'center' }}>
            <div><Skeleton className="h-4 w-32 mb-1 bg-white/5" /><Skeleton className="h-3 w-20 bg-white/5" /></div>
            <Skeleton className="h-5 w-16 rounded-md bg-white/5" />
            <Skeleton className="h-5 w-14 rounded-md bg-white/5" />
            <Skeleton className="h-4 w-28 bg-white/5" />
            <Skeleton className="h-4 w-20 bg-white/5" />
            <div style={{ display:'flex', gap:4 }}>
              <Skeleton className="h-7 w-16 rounded-md bg-white/5" />
              <Skeleton className="h-7 w-7 rounded-md bg-white/5" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
