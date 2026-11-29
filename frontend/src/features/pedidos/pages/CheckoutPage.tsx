import { Link, useNavigate } from 'react-router-dom'
import { handleApiError } from '@/shared/api/handleApiError'
import EstadoVacio from '@/shared/components/EstadoVacio'
import EncabezadoPagina from '@/shared/layout/EncabezadoPagina'
import { formatearPrecio } from '@/shared/utils/formato'
import Card from '@/shared/ui/Card'
import { useCartStore } from '@/store/cartStore'
import CheckoutForm, { type DatosCheckout } from '../components/CheckoutForm'
import { useCrearPedido } from '../hooks/usePedidos'

function CheckoutPage() {
  const items = useCartStore((s) => s.items)
  const total = useCartStore((s) => s.total())
  const vaciar = useCartStore((s) => s.vaciar)
  const crearPedido = useCrearPedido()
  const navigate = useNavigate()

  const confirmar = async (datos: DatosCheckout) => {
    await crearPedido.mutateAsync({
      items: items.map((i) => ({ producto_id: i.producto_id, cantidad: i.cantidad })),
      forma_pago: datos.forma_pago,
      direccion_entrega: datos.direccion_entrega.trim(),
      notas: datos.notas.trim() || null,
    })
    // Pedido creado: se vacía el carrito y se va a «Mis pedidos»
    vaciar()
    navigate('/mis-pedidos', { replace: true })
  }

  if (items.length === 0) {
    return (
      <EstadoVacio
        titulo="No hay productos para confirmar"
        mensaje="Tu carrito está vacío."
        accion={
          <Link to="/" className="font-semibold text-orange-700 hover:underline">
            Ir al catálogo
          </Link>
        }
      />
    )
  }

  return (
    <section>
      <EncabezadoPagina titulo="Confirmar pedido" subtitulo="Indicá dónde y cómo vas a pagar." />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Card className="p-6">
          <CheckoutForm
            onConfirmar={confirmar}
            errorServidor={crearPedido.isError ? handleApiError(crearPedido.error) : null}
          />
        </Card>

        <Card className="h-fit p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900">Tu pedido</h2>
            <Link to="/carrito" className="text-sm text-orange-700 hover:underline">
              Editar
            </Link>
          </div>
          <ul className="mt-4 flex flex-col gap-2 text-sm">
            {items.map((i) => (
              <li key={i.producto_id} className="flex justify-between gap-3">
                <span className="text-slate-700">
                  {i.cantidad} × {i.nombre}
                </span>
                <span className="font-medium whitespace-nowrap">
                  {formatearPrecio(i.precio_unitario * i.cantidad)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-slate-100 pt-3 text-base font-extrabold">
            <span>Total</span>
            <span>{formatearPrecio(total)}</span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            El precio final lo confirma el sistema al crear el pedido.
          </p>
        </Card>
      </div>
    </section>
  )
}

export default CheckoutPage
