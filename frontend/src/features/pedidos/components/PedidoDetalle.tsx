import { formatearFecha, formatearPrecio } from '@/shared/utils/formato'
import { NOMBRE_FORMA_PAGO, type Pedido } from '../types/pedido'

interface PedidoDetalleProps {
  pedido: Pedido
}

// Líneas del pedido con la copia del nombre y del precio (no cambian después de crearlo)
function PedidoDetalle({ pedido }: PedidoDetalleProps) {
  return (
    <div className="flex flex-col gap-4 text-sm">
      <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
        <div>
          <dt className="text-xs text-slate-500 uppercase">Dirección</dt>
          <dd className="font-medium text-slate-800">{pedido.direccion_entrega}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500 uppercase">Forma de pago</dt>
          <dd className="font-medium text-slate-800">{NOMBRE_FORMA_PAGO[pedido.forma_pago]}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500 uppercase">Creado</dt>
          <dd className="text-slate-700">{formatearFecha(pedido.created_at)}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500 uppercase">Última actualización</dt>
          <dd className="text-slate-700">{formatearFecha(pedido.updated_at)}</dd>
        </div>
        {pedido.notas && (
          <div className="sm:col-span-2">
            <dt className="text-xs text-slate-500 uppercase">Notas</dt>
            <dd className="text-slate-700">{pedido.notas}</dd>
          </div>
        )}
      </dl>

      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
            <tr>
              <th className="px-3 py-2">Producto</th>
              <th className="px-3 py-2 text-right">Precio</th>
              <th className="px-3 py-2 text-right">Cant.</th>
              <th className="px-3 py-2 text-right">Subtotal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {pedido.items.map((linea) => (
              <tr key={linea.producto_id}>
                <td className="px-3 py-2">{linea.nombre_producto}</td>
                <td className="px-3 py-2 text-right">{formatearPrecio(linea.precio_unitario)}</td>
                <td className="px-3 py-2 text-right">{linea.cantidad}</td>
                <td className="px-3 py-2 text-right font-medium">
                  {formatearPrecio(linea.subtotal)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-slate-200 font-extrabold">
              <td className="px-3 py-2" colSpan={3}>
                Total
              </td>
              <td className="px-3 py-2 text-right">{formatearPrecio(pedido.total)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}

export default PedidoDetalle
