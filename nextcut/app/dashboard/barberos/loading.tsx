import { Skeleton } from '@/components/ui/skeleton'

export default function BarberosLoading() {
  return (
    <div>
      {/* Cabecera */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <Skeleton className="h-7 w-32 mb-2 bg-white/5 rounded" />
          <Skeleton className="h-4 w-44 bg-white/5 rounded" />
        </div>
        <Skeleton className="h-9 w-36 bg-white/5 rounded-lg" />
      </div>

      {/* Barra de filtros */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
        <Skeleton className="h-9 w-48 bg-white/5 rounded-lg" />
        <Skeleton className="h-9 w-56 bg-white/5 rounded-lg" />
      </div>

      {/* Tabla */}
      <div style={{
        background: 'rgba(255,255,255,0.02)',
        border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: 14,
        overflow: 'hidden',
      }}>
        {/* Cabecera tabla */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '2fr 2fr 1.5fr 2.5fr 1fr 1fr',
          gap: 16,
          padding: '11px 16px',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
        }}>
          {['Barbero', 'Barbería', 'Teléfono', 'Horario', 'Estado', ''].map((_, i) => (
            <Skeleton key={i} className="h-3 w-full bg-white/5 rounded" />
          ))}
        </div>

        {/* Filas */}
        {Array.from({ length: 7 }).map((_, i) => (
          <div
            key={i}
            style={{
              display: 'grid',
              gridTemplateColumns: '2fr 2fr 1.5fr 2.5fr 1fr 1fr',
              gap: 16,
              padding: '12px 16px',
              borderBottom: i < 6 ? '1px solid rgba(255,255,255,0.04)' : 'none',
              alignItems: 'center',
            }}
          >
            <div>
              <Skeleton className="h-4 w-28 mb-1 bg-white/5 rounded" />
            </div>
            <Skeleton className="h-4 w-24 bg-white/5 rounded" />
            <Skeleton className="h-4 w-20 bg-white/5 rounded" />
            <Skeleton className="h-4 w-36 bg-white/5 rounded" />
            <Skeleton className="h-5 w-16 bg-white/5 rounded-full" />
            <div style={{ display: 'flex', gap: 6 }}>
              <Skeleton className="h-7 w-7 bg-white/5 rounded-md" />
              <Skeleton className="h-7 w-7 bg-white/5 rounded-md" />
              <Skeleton className="h-7 w-7 bg-white/5 rounded-md" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
