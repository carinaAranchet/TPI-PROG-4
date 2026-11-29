import type { EstadoPedido } from '@/features/pedidos/types/pedido'

const ESTILOS: Record<EstadoPedido, { clase: string; texto: string }> = {
  PENDIENTE: { clase: 'bg-amber-100 text-amber-800 ring-amber-200', texto: 'Pendiente' },
  EN_PREPARACION: { clase: 'bg-sky-100 text-sky-800 ring-sky-200', texto: 'En preparación' },
  ENTREGADO: { clase: 'bg-emerald-100 text-emerald-800 ring-emerald-200', texto: 'Entregado' },
  CANCELADO: { clase: 'bg-slate-200 text-slate-700 ring-slate-300', texto: 'Cancelado' },
}

interface BadgeEstadoProps {
  estado: EstadoPedido
}

// Colorea los cuatro estados del pedido
function BadgeEstado({ estado }: BadgeEstadoProps) {
  const { clase, texto } = ESTILOS[estado]
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${clase}`}
    >
      {texto}
    </span>
  )
}

export default BadgeEstado
