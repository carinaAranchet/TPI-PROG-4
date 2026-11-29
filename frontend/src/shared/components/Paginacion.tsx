interface PaginacionProps {
  // Página actual, empezando en 0
  pagina: number
  totalPaginas: number
  onCambiar: (pagina: number) => void
  deshabilitado?: boolean
}

const claseBoton =
  'rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50'

function Paginacion({ pagina, totalPaginas, onCambiar, deshabilitado = false }: PaginacionProps) {
  if (totalPaginas <= 1) return null
  return (
    <nav aria-label="Paginación" className="flex items-center justify-center gap-3 text-sm">
      <button
        type="button"
        className={claseBoton}
        onClick={() => onCambiar(pagina - 1)}
        disabled={deshabilitado || pagina === 0}
      >
        ← Anterior
      </button>
      <span className="text-slate-600">
        Página <strong>{pagina + 1}</strong> de <strong>{totalPaginas}</strong>
      </span>
      <button
        type="button"
        className={claseBoton}
        onClick={() => onCambiar(pagina + 1)}
        disabled={deshabilitado || pagina >= totalPaginas - 1}
      >
        Siguiente →
      </button>
    </nav>
  )
}

export default Paginacion
