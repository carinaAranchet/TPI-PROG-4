import type { ReactNode } from 'react'

interface EstadoVacioProps {
  titulo: string
  mensaje?: string
  accion?: ReactNode
}

function EstadoVacio({ titulo, mensaje, accion }: EstadoVacioProps) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <span aria-hidden="true" className="text-4xl">
        🍽️
      </span>
      <p className="font-semibold text-slate-800">{titulo}</p>
      {mensaje && <p className="max-w-sm text-sm text-slate-500">{mensaje}</p>}
      {accion && <div className="mt-3">{accion}</div>}
    </div>
  )
}

export default EstadoVacio
