import { useState } from 'react'
import { formatearPrecio } from '@/shared/utils/formato'
import Button from '@/shared/ui/Button'
import Card from '@/shared/ui/Card'
import { useCartStore } from '@/store/cartStore'
import { useNotificationStore } from '@/store/notificationStore'
import type { ProductoRead } from '../types/producto'

interface ProductoCardProps {
  producto: ProductoRead
}

function ProductoCard({ producto }: ProductoCardProps) {
  const agregar = useCartStore((s) => s.agregar)
  const enCarrito = useCartStore(
    (s) => s.items.find((i) => i.producto_id === producto.id)?.cantidad ?? 0,
  )
  const notificar = useNotificationStore((s) => s.notificar)
  const [imagenRota, setImagenRota] = useState(false)

  const sinStock = producto.stock === 0
  const vendible = producto.disponible && !sinStock
  const alMaximo = enCarrito >= producto.stock

  const agregarAlCarrito = () => {
    agregar({
      producto_id: producto.id,
      nombre: producto.nombre,
      precio_unitario: producto.precio_base,
      imagen_url: producto.imagen_url,
      stock: producto.stock,
    })
    notificar(`"${producto.nombre}" agregado al carrito`)
  }

  return (
    <Card className="flex flex-col overflow-hidden">
      <div className="relative aspect-[4/3] shrink-0 overflow-hidden bg-slate-100">
        {producto.imagen_url && !imagenRota ? (
          <img
            src={producto.imagen_url}
            alt={producto.nombre}
            loading="lazy"
            onError={() => setImagenRota(true)}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-5xl" aria-hidden="true">
            🍽️
          </div>
        )}
        <span className="absolute top-2 left-2 rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-semibold text-slate-700 shadow-sm">
          {producto.categoria.nombre}
        </span>
        {!vendible && (
          <span className="absolute top-2 right-2 rounded-full bg-slate-900/80 px-2.5 py-0.5 text-xs font-semibold text-white">
            {sinStock ? 'Sin stock' : 'No disponible'}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="font-bold text-slate-900">{producto.nombre}</h3>
        {producto.descripcion && (
          <p className="line-clamp-2 text-sm text-slate-500">{producto.descripcion}</p>
        )}
        <div className="mt-auto flex items-end justify-between pt-2">
          <p className="text-lg font-extrabold text-orange-700">
            {formatearPrecio(producto.precio_base)}
          </p>
          <p className="text-xs text-slate-500">Stock: {producto.stock}</p>
        </div>
        <Button
          onClick={agregarAlCarrito}
          disabled={!vendible || alMaximo}
          className="w-full"
          title={alMaximo && vendible ? 'Ya agregaste todo el stock disponible' : undefined}
        >
          {enCarrito > 0 ? `Agregar al carrito (${enCarrito})` : 'Agregar al carrito'}
        </Button>
      </div>
    </Card>
  )
}

export default ProductoCard
