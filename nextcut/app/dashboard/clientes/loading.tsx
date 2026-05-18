import { Skeleton } from '@/components/ui/skeleton'

// Skeleton de la página de clientes: búsqueda + tabla
export default function Loading() {
  return (
    <div>
      {/* Cabecera */}
      <div style={{ marginBottom:24 }}>
        <Skeleton className="h-7 w-28 mb-2 bg-white/5" />
        <Skeleton className="h-4 w-52 bg-white/5" />
      </div>

      {/* Barra de búsqueda y filtros */}
      <div style={{ display:'flex', gap:10, marginBottom:20 }}>
        <Skeleton className="h-9 w-56 rounded-lg bg-white/5" />
        <Skeleton className="h-9 w-24 rounded-lg bg-white/5" />
        <Skeleton className="h-9 w-48 rounded-lg bg-white/5" />
      </div>

      {/* Tabla */}
      <div style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:14, overflow:'hidden' }}>
        <div style={{ padding:'11px 14px', borderBottom:'1px solid rgba(255,255,255,0.07)', display:'grid', gridTemplateColumns:'1.2fr 1fr 1fr 0.6fr 0.8fr 0.7fr 0.7fr 0.8fr', gap:8 }}>
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-3 w-14 bg-white/5" />
          ))}
        </div>
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} style={{ padding:'12px 14px', borderBottom:'1px solid rgba(255,255,255,0.04)', display:'grid', gridTemplateColumns:'1.2fr 1fr 1fr 0.6fr 0.8fr 0.7fr 0.7fr 0.8fr', gap:8, alignItems:'center' }}>
            <Skeleton className="h-4 w-28 bg-white/5" />
            <Skeleton className="h-4 w-24 bg-white/5" />
            <Skeleton className="h-4 w-24 bg-white/5" />
            <Skeleton className="h-5 w-8 rounded-md bg-white/5" />
            <Skeleton className="h-4 w-20 bg-white/5" />
            <Skeleton className="h-5 w-16 rounded-md bg-white/5" />
            <Skeleton className="h-4 w-20 bg-white/5" />
            <Skeleton className="h-7 w-20 rounded-md bg-white/5" />
          </div>
        ))}
      </div>
    </div>
  )
}
