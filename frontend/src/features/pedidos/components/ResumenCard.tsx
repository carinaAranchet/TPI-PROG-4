import Card from '@/shared/ui/Card'

interface ResumenCardProps {
  titulo: string
  valor: string
  icono: string
  acento: string
}

// Tarjeta con un indicador del resumen del negocio
function ResumenCard({ titulo, valor, icono, acento }: ResumenCardProps) {
  return (
    <Card className="flex items-center gap-4 p-5">
      <span
        aria-hidden="true"
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl ${acento}`}
      >
        {icono}
      </span>
      <div>
        <p className="text-sm text-slate-500">{titulo}</p>
        <p className="text-2xl font-extrabold text-slate-900">{valor}</p>
      </div>
    </Card>
  )
}

export default ResumenCard
