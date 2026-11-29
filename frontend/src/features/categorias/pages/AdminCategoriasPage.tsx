import type { ColumnDef } from '@tanstack/react-table'
import { useMemo, useState } from 'react'
import { handleApiError } from '@/shared/api/handleApiError'
import DataTable from '@/shared/components/DataTable'
import EstadoError from '@/shared/components/EstadoError'
import { SkeletonFilas } from '@/shared/components/Skeleton'
import EncabezadoPagina from '@/shared/layout/EncabezadoPagina'
import Button from '@/shared/ui/Button'
import Modal from '@/shared/ui/Modal'
import CategoriaForm from '../components/CategoriaForm'
import {
  useCategorias,
  useCrearCategoria,
  useEditarCategoria,
  useEliminarCategoria,
} from '../hooks/useCategorias'
import type { CategoriaCreate, CategoriaRead } from '../types/categoria'

type EstadoModal = { modo: 'crear' } | { modo: 'editar'; categoria: CategoriaRead } | null

function AdminCategoriasPage() {
  const categorias = useCategorias()
  const crear = useCrearCategoria()
  const editar = useEditarCategoria()
  const eliminar = useEliminarCategoria()

  const [modal, setModal] = useState<EstadoModal>(null)
  const [aEliminar, setAEliminar] = useState<CategoriaRead | null>(null)

  const abrirModal = (estado: EstadoModal) => {
    crear.reset()
    editar.reset()
    setModal(estado)
  }

  const guardar = async (datos: CategoriaCreate) => {
    if (modal?.modo === 'editar') {
      await editar.mutateAsync({ id: modal.categoria.id, datos })
    } else {
      await crear.mutateAsync(datos)
    }
    setModal(null)
  }

  const errorGuardar = crear.error ?? editar.error

  const columnas = useMemo<ColumnDef<CategoriaRead>[]>(
    () => [
      { accessorKey: 'id', header: 'ID' },
      {
        accessorKey: 'nombre',
        header: 'Nombre',
        cell: ({ row }) => <span className="font-semibold">{row.original.nombre}</span>,
      },
      {
        accessorKey: 'descripcion',
        header: 'Descripción',
        cell: ({ row }) => row.original.descripcion ?? <span className="text-slate-400">—</span>,
      },
      {
        id: 'acciones',
        header: 'Acciones',
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex justify-end gap-2">
            <Button
              variante="secundario"
              tamano="sm"
              onClick={() => abrirModal({ modo: 'editar', categoria: row.original })}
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

  return (
    <section>
      <EncabezadoPagina
        titulo="Categorías"
        subtitulo="Alta, edición y baja lógica de categorías."
        acciones={<Button onClick={() => abrirModal({ modo: 'crear' })}>+ Nueva categoría</Button>}
      />

      {categorias.isPending ? (
        <SkeletonFilas />
      ) : categorias.isError ? (
        <EstadoError
          mensaje={handleApiError(categorias.error)}
          onReintentar={() => void categorias.refetch()}
        />
      ) : (
        <DataTable
          datos={categorias.data}
          columnas={columnas}
          mensajeVacio="Todavía no hay categorías"
          placeholderBusqueda="Buscar categoría…"
        />
      )}

      <Modal
        abierto={modal !== null}
        titulo={modal?.modo === 'editar' ? 'Editar categoría' : 'Nueva categoría'}
        onClose={() => setModal(null)}
      >
        {modal && (
          <CategoriaForm
            key={modal.modo === 'editar' ? modal.categoria.id : 'nueva'}
            categoria={modal.modo === 'editar' ? modal.categoria : null}
            onGuardar={guardar}
            onCancelar={() => setModal(null)}
            errorServidor={errorGuardar ? handleApiError(errorGuardar) : null}
          />
        )}
      </Modal>

      <Modal abierto={aEliminar !== null} titulo="Eliminar categoría" onClose={() => setAEliminar(null)}>
        <p className="text-sm text-slate-600">
          ¿Dar de baja la categoría <strong>{aEliminar?.nombre}</strong>? Sus productos no se
          ocultan: para retirarlos del catálogo, dalos de baja desde Productos.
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

export default AdminCategoriasPage
