import { Link, useNavigate } from 'react-router-dom'
import EstadoVacio from '@/shared/components/EstadoVacio'
import EncabezadoPagina from '@/shared/layout/EncabezadoPagina'
import { formatearPrecio } from '@/shared/utils/formato'
import Button from '@/shared/ui/Button'
import Card from '@/shared/ui/Card'
import { useCartStore } from '@/store/cartStore'

function CarritoPage() {
  const items = useCartStore((s) => s.items)
  const total = useCartStore((s) => s.total())
  const quitar = useCartStore((s) => s.quitar)
  const cambiarCantidad = useCartStore((s) => s.cambiarCantidad)
  const vaciar = useCartStore((s) => s.vaciar)
  const navigate = useNavigate()

  if (items.length === 0) {
    return (
      <section>
        <EncabezadoPagina titulo="Tu carrito" />
        <EstadoVacio
          titulo="Tu carrito está vacío"
          mensaje="Agregá productos desde el catálogo para armar tu pedido."
          accion={
            <Link
              to="/"
              className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700"
            >
              Ver el catálogo
            </Link>
          }
        />
      </section>
    )
  }

  return (
    <section>
      <EncabezadoPagina
        titulo="Tu carrito"
        subtitulo="Revisá las cantidades antes de confirmar."
        acciones={
          <Button variante="fantasma" tamano="sm" onClick={vaciar}>
            Vaciar carrito
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card className="divide-y divide-slate-100">
          {items.map((item) => (
            <div key={item.producto_id} className="flex flex-wrap items-center gap-4 p-4">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                {item.imagen_url ? (
                  <img src={item.imagen_url} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-2xl">🍽️</div>
                )}
              </div>
              <div className="min-w-40 flex-1">
                <p className="font-semibold text-slate-900">{item.nombre}</p>
                <p className="text-sm text-slate-500">
                  {formatearPrecio(item.precio_unitario)} c/u
                </p>
              </div>

              <div className="flex items-center gap-2" aria-label={`Cantidad de ${item.nombre}`}>
                <button
                  type="button"
                  onClick={() => cambiarCantidad(item.producto_id, item.cantidad - 1)}
                  className="h-8 w-8 rounded-lg border border-slate-300 font-bold hover:bg-slate-50"
                  aria-label="Restar uno"
                >
                  −
                </button>
                <input
                  type="number"
                  min={1}
                  max={item.stock}
                  value={item.cantidad}
                  onChange={(e) => {
                    const valor = Number(e.target.value)
                    if (Number.isInteger(valor) && valor >= 1) {
                      cambiarCantidad(item.producto_id, valor)
                    }
                  }}
                  className="w-14 rounded-lg border border-slate-300 px-2 py-1 text-center text-sm"
                  aria-label="Cantidad"
                />
                <button
                  type="button"
                  onClick={() => cambiarCantidad(item.producto_id, item.cantidad + 1)}
                  disabled={item.cantidad >= item.stock}
                  className="h-8 w-8 rounded-lg border border-slate-300 font-bold hover:bg-slate-50 disabled:opacity-40"
                  aria-label="Sumar uno"
                >
                  +
                </button>
              </div>

              <p className="w-28 text-right font-bold text-slate-900">
                {formatearPrecio(item.precio_unitario * item.cantidad)}
              </p>
              <button
                type="button"
                onClick={() => quitar(item.producto_id)}
                className="text-sm font-medium text-red-600 hover:underline"
              >
                Quitar
              </button>
            </div>
          ))}
        </Card>

        <Card className="h-fit p-5">
          <h2 className="font-bold text-slate-900">Resumen</h2>
          <dl className="mt-4 flex flex-col gap-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <dt>Productos</dt>
              <dd>{items.reduce((s, i) => s + i.cantidad, 0)}</dd>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-extrabold text-slate-900">
              <dt>Total</dt>
              <dd>{formatearPrecio(total)}</dd>
            </div>
          </dl>
          <Button className="mt-5 w-full" onClick={() => navigate('/checkout')}>
            Confirmar pedido
          </Button>
          <Link to="/" className="mt-3 block text-center text-sm text-orange-700 hover:underline">
            Seguir comprando
          </Link>
        </Card>
      </div>
    </section>
  )
}

export default CarritoPage
