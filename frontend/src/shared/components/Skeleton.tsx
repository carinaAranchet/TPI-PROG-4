interface SkeletonProps {
  className?: string
}

// Bloque gris animado que ocupa el lugar del contenido mientras carga
function Skeleton({ className = '' }: SkeletonProps) {
  return <div aria-hidden="true" className={`animate-pulse rounded-lg bg-slate-200 ${className}`} />
}

interface SkeletonFilasProps {
  filas?: number
}

// Skeleton para tablas y listas
export function SkeletonFilas({ filas = 5 }: SkeletonFilasProps) {
  return (
    <div role="status" aria-label="Cargando" className="flex flex-col gap-3">
      {Array.from({ length: filas }, (_, i) => (
        <Skeleton key={i} className="h-12 w-full" />
      ))}
    </div>
  )
}

export default Skeleton
