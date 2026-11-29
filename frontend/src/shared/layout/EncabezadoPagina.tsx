import type { ReactNode } from 'react'

interface EncabezadoPaginaProps {
  titulo: string
  subtitulo?: string
  acciones?: ReactNode
}

function EncabezadoPagina({ titulo, subtitulo, acciones }: EncabezadoPaginaProps) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{titulo}</h1>
        {subtitulo && <p className="mt-1 text-sm text-slate-500">{subtitulo}</p>}
      </div>
      {acciones}
    </div>
  )
}

export default EncabezadoPagina
