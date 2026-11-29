import { handleApiError } from '@/shared/api/handleApiError'
import EstadoError from '@/shared/components/EstadoError'
import Skeleton from '@/shared/components/Skeleton'
import EncabezadoPagina from '@/shared/layout/EncabezadoPagina'
import { formatearPrecio } from '@/shared/utils/formato'
import ResumenCard from '../components/ResumenCard'
import { useResumenPedidos } from '../hooks/usePedidos'

function AdminResumenPage() {
  const resumen = useResumenPedidos()

  return (
    <section>
      <EncabezadoPagina titulo="Resumen del negocio" subtitulo="Indicadores de los pedidos." />

      {resumen.isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : resumen.isError ? (
        <EstadoError
          mensaje={handleApiError(resumen.error)}
          onReintentar={() => void resumen.refetch()}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <ResumenCard
            titulo="Ingresos (entregados)"
            valor={formatearPrecio(resumen.data.ingresos_entregados)}
            icono="💰"
            acento="bg-emerald-100"
          />
          <ResumenCard
            titulo="Pedidos de hoy"
            valor={String(resumen.data.pedidos_hoy)}
            icono="📅"
            acento="bg-orange-100"
          />
          <ResumenCard
            titulo="Pendientes"
            valor={String(resumen.data.pendientes)}
            icono="⏳"
            acento="bg-amber-100"
          />
          <ResumenCard
            titulo="En preparación"
            valor={String(resumen.data.en_preparacion)}
            icono="👨‍🍳"
            acento="bg-sky-100"
          />
          <ResumenCard
            titulo="Entregados"
            valor={String(resumen.data.entregados)}
            icono="✅"
            acento="bg-emerald-100"
          />
          <ResumenCard
            titulo="Cancelados"
            valor={String(resumen.data.cancelados)}
            icono="✖️"
            acento="bg-slate-200"
          />
        </div>
      )}
    </section>
  )
}

export default AdminResumenPage
