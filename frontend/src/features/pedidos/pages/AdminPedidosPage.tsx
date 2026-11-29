import type { ColumnDef } from '@tanstack/react-table'
import { useMemo, useState } from 'react'
import { useUsuarios } from '@/features/usuarios/hooks/useUsuarios'
import { handleApiError } from '@/shared/api/handleApiError'
import DataTable from '@/shared/components/DataTable'
import EstadoError from '@/shared/components/EstadoError'
import { SkeletonFilas } from '@/shared/components/Skeleton'
import EncabezadoPagina from '@/shared/layout/EncabezadoPagina'
import { formatearFecha, formatearPrecio } from '@/shared/utils/formato'
import BadgeEstado from '@/shared/ui/BadgeEstado'
import Button from '@/shared/ui/Button'
import { claseInput } from '@/shared/ui/Input'
import Modal from '@/shared/ui/Modal'
import PedidoDetalle from '../components/PedidoDetalle'
import { useCambiarEstadoPedido, usePedidos } from '../hooks/usePedidos'
import {
  ESTADOS_PEDIDO,
  NOMBRE_ESTADO,
  NOMBRE_FORMA_PAGO,
  type EstadoPedido,
  type Pedido,
} from '../types/pedido'

// Misma máquina de estados que el backend: define qué botón mostrar en cada fila.
// La validación real la hace el Service de pedidos (400 si la transición es inválida).
const SIGUIENTE: Partial<Record<EstadoPedido, { estado: EstadoPedido; texto: string }>> = {
  PENDIENTE: { estado: 'EN_PREPARACION', texto: 'Preparar' },
  EN_PREPARACION: { estado: 'ENTREGADO', texto: 'Entregar' },
}
const CANCELABLES: EstadoPedido[] = ['PENDIENTE', 'EN_PREPARACION']

function AdminPedidosPage() {
  const [estado, setEstado] = useState<EstadoPedido | undefined>(undefined)
  const [detalle, setDetalle] = useState<Pedido | null>(null)
  const [aCancelar, setACancelar] = useState<Pedido | null>(null)

  // El panel pide hasta 100 pedidos y la tabla pagina del lado del cliente
  const pedidos = usePedidos({ skip: 0, limit: 100, estado })
  const usuarios = useUsuarios()
  const cambiarEstado = useCambiarEstadoPedido()

  const nombres = useMemo(
    () => new Map((usuarios.data ?? []).map((u) => [u.id, u.username])),
    [usuarios.data],
  )

  const columnas = useMemo<ColumnDef<Pedido>[]>(
    () => [
      { accessorKey: 'id', header: '#', cell: ({ row }) => `#${row.original.id}` },
      {
        id: 'cliente',
        header: 'Cliente',
        accessorFn: (p) => nombres.get(p.usuario_id) ?? `Usuario ${p.usuario_id}`,
      },
      {
        accessorKey: 'created_at',
        header: 'Fecha',
        cell: ({ row }) => formatearFecha(row.original.created_at),
      },
      {
        accessorKey: 'forma_pago',
        header: 'Pago',
        cell: ({ row }) => NOMBRE_FORMA_PAGO[row.original.forma_pago],
      },
      {
        accessorKey: 'total',
        header: 'Total',
        cell: ({ row }) => (
          <span className="font-semibold">{formatearPrecio(row.original.total)}</span>
        ),
      },
      {
        accessorKey: 'estado',
        header: 'Estado',
        cell: ({ row }) => <BadgeEstado estado={row.original.estado} />,
      },
      {
        id: 'acciones',
        header: 'Acciones',
        enableSorting: false,
        cell: ({ row }) => {
          const pedido = row.original
          const siguiente = SIGUIENTE[pedido.estado]
          const ocupado = cambiarEstado.isPending && cambiarEstado.variables?.id === pedido.id
          return (
            <div className="flex flex-wrap justify-end gap-2">
              <Button variante="secundario" tamano="sm" onClick={() => setDetalle(pedido)}>
                Ver
              </Button>
              {siguiente && (
                <Button
                  variante="exito"
                  tamano="sm"
                  cargando={ocupado}
                  onClick={() => cambiarEstado.mutate({ id: pedido.id, estado: siguiente.estado })}
                >
                  {siguiente.texto}
                </Button>
              )}
              {CANCELABLES.includes(pedido.estado) && (
                <Button variante="peligro" tamano="sm" onClick={() => setACancelar(pedido)}>
                  Cancelar
                </Button>
              )}
            </div>
          )
        },
      },
    ],
    [nombres, cambiarEstado],
  )

  const confirmarCancelacion = () => {
    if (!aCancelar) return
    cambiarEstado.mutate(
      { id: aCancelar.id, estado: 'CANCELADO' },
      { onSettled: () => setACancelar(null) },
    )
  }

  return (
    <section>
      <EncabezadoPagina
        titulo="Pedidos"
        subtitulo="Avanzá o cancelá los pedidos según su estado."
        acciones={
          <div className="w-full sm:w-56">
            <select
              value={estado ?? ''}
              onChange={(e) =>
                setEstado(e.target.value ? (e.target.value as EstadoPedido) : undefined)
              }
              aria-label="Filtrar por estado"
              className={claseInput}
            >
              <option value="">Todos los estados</option>
              {ESTADOS_PEDIDO.map((e) => (
                <option key={e} value={e}>
                  {NOMBRE_ESTADO[e]}
                </option>
              ))}
            </select>
          </div>
        }
      />

      {pedidos.isPending ? (
        <SkeletonFilas />
      ) : pedidos.isError ? (
        <EstadoError
          mensaje={handleApiError(pedidos.error)}
          onReintentar={() => void pedidos.refetch()}
        />
      ) : (
        <DataTable
          datos={pedidos.data.items}
          columnas={columnas}
          mensajeVacio={
            estado ? `No hay pedidos en estado "${NOMBRE_ESTADO[estado]}"` : 'Todavía no hay pedidos'
          }
          placeholderBusqueda="Buscar por cliente, número…"
        />
      )}

      <Modal
        abierto={detalle !== null}
        titulo={`Pedido #${detalle?.id ?? ''}`}
        onClose={() => setDetalle(null)}
        ancho="lg"
      >
        {detalle && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3 text-sm">
              <BadgeEstado estado={detalle.estado} />
              <span className="text-slate-600">
                Cliente: <strong>{nombres.get(detalle.usuario_id) ?? detalle.usuario_id}</strong>
              </span>
            </div>
            <PedidoDetalle pedido={detalle} />
          </div>
        )}
      </Modal>

      <Modal abierto={aCancelar !== null} titulo="Cancelar pedido" onClose={() => setACancelar(null)}>
        <p className="text-sm text-slate-600">
          ¿Cancelar el pedido <strong>#{aCancelar?.id}</strong>? El stock de sus productos se
          restituye.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variante="secundario" onClick={() => setACancelar(null)}>
            Volver
          </Button>
          <Button variante="peligro" cargando={cambiarEstado.isPending} onClick={confirmarCancelacion}>
            Sí, cancelar
          </Button>
        </div>
      </Modal>
    </section>
  )
}

export default AdminPedidosPage
