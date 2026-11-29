import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

export interface ItemCarrito {
  producto_id: number
  nombre: string
  precio_unitario: number
  cantidad: number
  imagen_url: string | null
  // Stock conocido al agregar: limita la cantidad en la interfaz.
  // La validación real la hace el backend al crear el pedido (RN-01).
  stock: number
}

export type ProductoParaCarrito = Omit<ItemCarrito, 'cantidad'>

interface CartState {
  items: ItemCarrito[]
  agregar: (producto: ProductoParaCarrito, cantidad?: number) => void
  quitar: (productoId: number) => void
  cambiarCantidad: (productoId: number, cantidad: number) => void
  vaciar: () => void
  total: () => number
  cantidadTotal: () => number
}

// Carrito del cliente: persiste en localStorage (sobrevive a recargar la página)
export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      agregar: (producto, cantidad = 1) =>
        set((estado) => {
          const existente = estado.items.find((i) => i.producto_id === producto.producto_id)
          if (existente) {
            return {
              items: estado.items.map((i) =>
                i.producto_id === producto.producto_id
                  ? {
                      ...i,
                      ...producto,
                      cantidad: Math.min(i.cantidad + cantidad, producto.stock),
                    }
                  : i,
              ),
            }
          }
          return {
            items: [...estado.items, { ...producto, cantidad: Math.min(cantidad, producto.stock) }],
          }
        }),

      quitar: (productoId) =>
        set((estado) => ({ items: estado.items.filter((i) => i.producto_id !== productoId) })),

      cambiarCantidad: (productoId, cantidad) =>
        set((estado) => ({
          items: estado.items
            .map((i) =>
              i.producto_id === productoId
                ? { ...i, cantidad: Math.min(Math.max(cantidad, 0), i.stock) }
                : i,
            )
            .filter((i) => i.cantidad > 0),
        })),

      vaciar: () => set({ items: [] }),

      total: () => get().items.reduce((suma, i) => suma + i.precio_unitario * i.cantidad, 0),

      cantidadTotal: () => get().items.reduce((suma, i) => suma + i.cantidad, 0),
    }),
    {
      name: 'foodstore-cart',
      storage: createJSONStorage(() => localStorage),
      partialize: (estado) => ({ items: estado.items }),
    },
  ),
)
