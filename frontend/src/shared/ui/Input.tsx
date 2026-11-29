import type { ReactNode } from 'react'

// Clases comunes para input, select y textarea
export const claseInput =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 focus:outline-none aria-[invalid=true]:border-red-400'

interface CampoProps {
  id: string
  etiqueta: string
  // field.state.meta.errors de TanStack Form
  errores?: ReadonlyArray<unknown>
  // Los errores se muestran recién cuando el usuario tocó el campo
  mostrarErrores?: boolean
  ayuda?: string
  children: ReactNode
}

// Envoltorio de un campo de formulario: etiqueta, control y mensajes de error
export function Campo({
  id,
  etiqueta,
  errores = [],
  mostrarErrores = false,
  ayuda,
  children,
}: CampoProps) {
  const mensajes = mostrarErrores
    ? [...new Set(errores.filter((e): e is string => typeof e === 'string' && e !== ''))]
    : []
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-slate-700">
        {etiqueta}
      </label>
      {children}
      {ayuda && mensajes.length === 0 && <p className="text-xs text-slate-500">{ayuda}</p>}
      {mensajes.map((mensaje) => (
        <p key={mensaje} className="text-xs text-red-600">
          {mensaje}
        </p>
      ))}
    </div>
  )
}

interface ErrorFormularioProps {
  mensaje: string | null
}

// Error devuelto por la API (por ejemplo, 409): se muestra dentro del formulario
export function ErrorFormulario({ mensaje }: ErrorFormularioProps) {
  if (!mensaje) return null
  return (
    <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
      {mensaje}
    </p>
  )
}
