import { useState } from 'react'
import { Link } from 'react-router-dom'
import { handleApiError } from '@/shared/api/handleApiError'
import EstadoError from '@/shared/components/EstadoError'
import EstadoVacio from '@/shared/components/EstadoVacio'
import Paginacion from '@/shared/components/Paginacion'
import { SkeletonFilas } from '@/shared/components/Skeleton'
import EncabezadoPagina from '@/shared/layout/EncabezadoPagina'
import { formatearFecha, formatearPrecio } from '@/shared/utils/formato'
import BadgeEstado from '@/shared/ui/BadgeEstado'
import Button from '@/shared/ui/Button'
import Card from '@/shared/ui/Card'
import Modal from '@/shared/ui/Modal'
import PedidoDetalle from '../components/PedidoDetalle'
import { useCancelarPedido, usePedidos } from '../hooks/usePedidos'
import type { Pedido } from '../types/pedido'

const POR_PAGINA = 10

function MisPedidosPage() {
  const [pagina, setPagina] = useState(0)
  const [abierto, setAbierto] = useState<number | null>(null)
  const [aCancelar, setACancelar] = useState<Pedido | null>(null)

  const pedidos = usePedidos({ skip: pagina * POR_PAGINA, limit: POR_PAGINA })
  const cancelar = useCancelarPedido()

  const confirmarCancelacion = () => {
    if (!aCancelar) return
    cancelar.mutate(aCancelar.id, { onSettled: () => setACancelar(null) })
  }

  const total = pedidos.data?.total ?? 0

  return (
    <section>
      <EncabezadoPagina titulo="Mis pedidos" subtitulo="Seguí el estado de tus pedidos." />

      {pedidos.isPending ? (
        <SkeletonFilas filas={4} />
      ) : pedidos.isError ? (
        <EstadoError
          mensaje={handleApiError(pedidos.error)}
          onReintentar={() => void pedidos.refetch()}
        />
      ) : pedidos.data.items.length === 0 ? (
        <EstadoVacio
          titulo="Todavía no hiciste pedidos"
          accion={
            <Link to="/" className="font-semibold text-orange-700 hover:underline">
              Ver el catálogo
            </Link>
          }
        />
      ) : (
        <div className="flex flex-col gap-4">
          {pedidos.data.items.map((pedido) => {
            const expandido = abierto === pedido.id
            return (
              <Card key={pedido.id} className="overflow-hidden">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 p-4">
                  <div className="min-w-32">
                    <p className="font-bold text-slate-900">Pedido #{pedido.id}</p>
                    <p className="text-xs text-slate-500">{formatearFecha(pedido.created_at)}</p>
                  </div>
                  <BadgeEstado estado={pedido.estado} />
                  <p className="text-sm text-slate-600">
                    {pedido.items.reduce((s, i) => s + i.cantidad, 0)} producto(s)
                  </p>
                  <p className="ml-auto text-lg font-extrabold text-slate-900">
                    {formatearPrecio(pedido.total)}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variante="secundario"
                      tamano="sm"
                      onClick={() => setAbierto(expandido ? null : pedido.id)}
                      aria-expanded={expandido}
                    >
                      {expandido ? 'Ocultar detalle' : 'Ver detalle'}
                    </Button>
                    {/* RN-04: el cliente solo cancela pedidos PENDIENTE */}
                    {pedido.estado === 'PENDIENTE' && (
                      <Button variante="peligro" tamano="sm" onClick={() => setACancelar(pedido)}>
                        Cancelar
                      </Button>
                    )}
                  </div>
                </div>
                {expandido && (
                  <div className="border-t border-slate-100 bg-slate-50/60 p-4">
                    <PedidoDetalle pedido={pedido} />
                  </div>
                )}
              </Card>
            )
          })}
          <Paginacion
            pagina={pagina}
            totalPaginas={Math.ceil(total / POR_PAGINA)}
            onCambiar={setPagina}
            deshabilitado={pedidos.isPlaceholderData}
          />
        </div>
      )}

      <Modal abierto={aCancelar !== null} titulo="Cancelar pedido" onClose={() => setACancelar(null)}>
        <p className="text-sm text-slate-600">
          ¿Seguro que querés cancelar el pedido <strong>#{aCancelar?.id}</strong>? Esta acción no
          se puede deshacer.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variante="secundario" onClick={() => setACancelar(null)}>
            Volver
          </Button>
          <Button variante="peligro" cargando={cancelar.isPending} onClick={confirmarCancelacion}>
            Sí, cancelar
          </Button>
        </div>
      </Modal>
    </section>
  )
}

export default MisPedidosPage
