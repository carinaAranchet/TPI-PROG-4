import type { ColumnDef } from '@tanstack/react-table'
import { useMemo, useState } from 'react'
import { useCategorias } from '@/features/categorias/hooks/useCategorias'
import { handleApiError } from '@/shared/api/handleApiError'
import DataTable from '@/shared/components/DataTable'
import EstadoError from '@/shared/components/EstadoError'
import { SkeletonFilas } from '@/shared/components/Skeleton'
import EncabezadoPagina from '@/shared/layout/EncabezadoPagina'
import { formatearPrecio } from '@/shared/utils/formato'
import Button from '@/shared/ui/Button'
import Modal from '@/shared/ui/Modal'
import ProductoForm from '../components/ProductoForm'
import StockForm from '../components/StockForm'
import {
  useActualizarStock,
  useCrearProducto,
  useEditarProducto,
  useEliminarProducto,
  useProductos,
} from '../hooks/useProductos'
import type { ProductoCreate, ProductoRead, ProductoStockUpdate } from '../types/producto'

type EstadoModal =
  | { modo: 'crear' }
  | { modo: 'editar'; producto: ProductoRead }
  | { modo: 'stock'; producto: ProductoRead }
  | null

function AdminProductosPage() {
  // El panel pide limit=100 y TanStack Table pagina del lado del cliente
  const productos = useProductos({ skip: 0, limit: 100 })
  const categorias = useCategorias()
  const crear = useCrearProducto()
  const editar = useEditarProducto()
  const stock = useActualizarStock()
  const eliminar = useEliminarProducto()

  const [modal, setModal] = useState<EstadoModal>(null)
  const [aEliminar, setAEliminar] = useState<ProductoRead | null>(null)

  const abrirModal = (estado: EstadoModal) => {
    crear.reset()
    editar.reset()
    stock.reset()
    setModal(estado)
  }

  const guardar = async (datos: ProductoCreate) => {
    if (modal?.modo === 'editar') {
      await editar.mutateAsync({ id: modal.producto.id, datos })
    } else {
      await crear.mutateAsync(datos)
    }
    setModal(null)
  }

  const guardarStock = async (datos: ProductoStockUpdate) => {
    if (modal?.modo !== 'stock') return
    await stock.mutateAsync({ id: modal.producto.id, datos })
    setModal(null)
  }

  const errorGuardar = crear.error ?? editar.error

  const columnas = useMemo<ColumnDef<ProductoRead>[]>(
    () => [
      {
        accessorKey: 'nombre',
        header: 'Producto',
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-slate-100">
              {row.original.imagen_url && (
                <img src={row.original.imagen_url} alt="" className="h-full w-full object-cover" />
              )}
            </div>
            <span className="font-semibold">{row.original.nombre}</span>
          </div>
        ),
      },
      { id: 'categoria', header: 'Categoría', accessorFn: (p) => p.categoria.nombre },
      {
        accessorKey: 'precio_base',
        header: 'Precio',
        cell: ({ row }) => formatearPrecio(row.original.precio_base),
      },
      {
        accessorKey: 'stock',
        header: 'Stock',
        cell: ({ row }) => (
          <span className={row.original.stock === 0 ? 'font-semibold text-red-600' : ''}>
            {row.original.stock}
          </span>
        ),
      },
      {
        accessorKey: 'disponible',
        header: 'Disponible',
        cell: ({ row }) =>
          row.original.disponible ? (
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
              Sí
            </span>
          ) : (
            <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-700">
              No
            </span>
          ),
      },
      {
        id: 'acciones',
        header: 'Acciones',
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              variante="secundario"
              tamano="sm"
              onClick={() => abrirModal({ modo: 'stock', producto: row.original })}
            >
              Stock
            </Button>
            <Button
              variante="secundario"
              tamano="sm"
              onClick={() => abrirModal({ modo: 'editar', producto: row.original })}
            >
              Editar
            </Button>
            <Button variante="peligro" tamano="sm" onClick={() => setAEliminar(row.original)}>
              Eliminar
            </Button>
          </div>
        ),
      },
    ],
    // Sin dependencias: las acciones solo usan setters de estado y reset(), que son estables
    [],
  )

  const tituloModal =
    modal?.modo === 'editar'
      ? 'Editar producto'
      : modal?.modo === 'stock'
        ? 'Stock y disponibilidad'
        : 'Nuevo producto'

  return (
    <section>
      <EncabezadoPagina
        titulo="Productos"
        subtitulo="Catálogo, precios, stock y disponibilidad."
        acciones={
          <Button onClick={() => abrirModal({ modo: 'crear' })} disabled={!categorias.data?.length}>
            + Nuevo producto
          </Button>
        }
      />

      {productos.isPending ? (
        <SkeletonFilas />
      ) : productos.isError ? (
        <EstadoError
          mensaje={handleApiError(productos.error)}
          onReintentar={() => void productos.refetch()}
        />
      ) : (
        <DataTable
          datos={productos.data.items}
          columnas={columnas}
          mensajeVacio="Todavía no hay productos"
          placeholderBusqueda="Buscar producto o categoría…"
        />
      )}

      <Modal
        abierto={modal !== null}
        titulo={tituloModal}
        onClose={() => setModal(null)}
        ancho={modal?.modo === 'stock' ? 'md' : 'lg'}
      >
        {modal?.modo === 'stock' ? (
          <StockForm
            key={`stock-${modal.producto.id}`}
            producto={modal.producto}
            onGuardar={guardarStock}
            onCancelar={() => setModal(null)}
            errorServidor={stock.isError ? handleApiError(stock.error) : null}
          />
        ) : modal ? (
          <ProductoForm
            key={modal.modo === 'editar' ? modal.producto.id : 'nuevo'}
            producto={modal.modo === 'editar' ? modal.producto : null}
            categorias={categorias.data ?? []}
            onGuardar={guardar}
            onCancelar={() => setModal(null)}
            errorServidor={errorGuardar ? handleApiError(errorGuardar) : null}
          />
        ) : null}
      </Modal>

      <Modal abierto={aEliminar !== null} titulo="Eliminar producto" onClose={() => setAEliminar(null)}>
        <p className="text-sm text-slate-600">
          ¿Dar de baja <strong>{aEliminar?.nombre}</strong>? Deja de aparecer en el catálogo; los
          pedidos existentes conservan sus datos.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variante="secundario" onClick={() => setAEliminar(null)}>
            Volver
          </Button>
          <Button
            variante="peligro"
            cargando={eliminar.isPending}
            onClick={() => {
              if (aEliminar) eliminar.mutate(aEliminar.id, { onSettled: () => setAEliminar(null) })
            }}
          >
            Eliminar
          </Button>
        </div>
      </Modal>
    </section>
  )
}

export default AdminProductosPage
