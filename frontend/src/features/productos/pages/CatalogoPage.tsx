import { useRef, useState } from 'react'
import { useCategorias } from '@/features/categorias/hooks/useCategorias'
import { handleApiError } from '@/shared/api/handleApiError'
import EstadoError from '@/shared/components/EstadoError'
import EstadoVacio from '@/shared/components/EstadoVacio'
import Paginacion from '@/shared/components/Paginacion'
import Skeleton from '@/shared/components/Skeleton'
import EncabezadoPagina from '@/shared/layout/EncabezadoPagina'
import { claseInput } from '@/shared/ui/Input'
import ProductoCard from '../components/ProductoCard'
import { useProductos } from '../hooks/useProductos'

const POR_PAGINA = 8

function CatalogoPage() {
  const [pagina, setPagina] = useState(0)
  const [busqueda, setBusqueda] = useState('')
  // Texto que se envía al backend: se actualiza 400 ms después de dejar de escribir
  const [search, setSearch] = useState('')
  const [categoriaId, setCategoriaId] = useState<number | undefined>(undefined)
  const temporizador = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const categorias = useCategorias()
  // Paginación en el servidor: skip = página × limit
  const productos = useProductos({
    skip: pagina * POR_PAGINA,
    limit: POR_PAGINA,
    search: search || undefined,
    categoria_id: categoriaId,
  })

  const cambiarBusqueda = (valor: string) => {
    setBusqueda(valor)
    clearTimeout(temporizador.current)
    temporizador.current = setTimeout(() => {
      setSearch(valor.trim())
      setPagina(0)
    }, 400)
  }

  const cambiarCategoria = (valor: string) => {
    setCategoriaId(valor ? Number(valor) : undefined)
    setPagina(0)
  }

  const limpiarFiltros = () => {
    clearTimeout(temporizador.current)
    setBusqueda('')
    setSearch('')
    setCategoriaId(undefined)
    setPagina(0)
  }

  const total = productos.data?.total ?? 0
  const totalPaginas = Math.ceil(total / POR_PAGINA)
  const hayFiltros = search !== '' || categoriaId !== undefined

  return (
    <section>
      <EncabezadoPagina
        titulo="Nuestro menú"
        subtitulo="Elegí tus platos favoritos y armá tu pedido."
      />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={busqueda}
          onChange={(e) => cambiarBusqueda(e.target.value)}
          placeholder="Buscar por nombre…"
          aria-label="Buscar productos por nombre"
          className={`${claseInput} sm:max-w-sm`}
        />
        <select
          value={categoriaId ?? ''}
          onChange={(e) => cambiarCategoria(e.target.value)}
          aria-label="Filtrar por categoría"
          className={`${claseInput} sm:max-w-xs`}
          disabled={categorias.isLoading}
        >
          <option value="">Todas las categorías</option>
          {categorias.data?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </select>
        {hayFiltros && (
          <button
            type="button"
            onClick={limpiarFiltros}
            className="text-sm font-medium text-orange-700 hover:underline"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {productos.isPending ? (
        // Skeleton mientras se carga la primera página
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: POR_PAGINA }, (_, i) => (
            <div key={i} className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3">
              <Skeleton className="aspect-[4/3] w-full" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-9 w-full" />
            </div>
          ))}
        </div>
      ) : productos.isError ? (
        <EstadoError
          mensaje={handleApiError(productos.error)}
          onReintentar={() => void productos.refetch()}
        />
      ) : productos.data.items.length === 0 ? (
        <EstadoVacio
          titulo="No encontramos productos"
          mensaje={
            hayFiltros
              ? 'Probá con otra búsqueda o con otra categoría.'
              : 'Todavía no hay productos en el catálogo.'
          }
        />
      ) : (
        <div className="flex flex-col gap-6">
          <p className="text-sm text-slate-500">
            {total} producto{total === 1 ? '' : 's'}
          </p>
          <div
            className={`grid grid-cols-1 gap-5 transition-opacity sm:grid-cols-2 lg:grid-cols-4 ${productos.isPlaceholderData ? 'opacity-60' : ''}`}
          >
            {productos.data.items.map((p) => (
              <ProductoCard key={p.id} producto={p} />
            ))}
          </div>
          <Paginacion
            pagina={pagina}
            totalPaginas={totalPaginas}
            onCambiar={setPagina}
            deshabilitado={productos.isPlaceholderData}
          />
        </div>
      )}
    </section>
  )
}

export default CatalogoPage
