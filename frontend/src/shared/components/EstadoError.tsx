interface EstadoErrorProps {
  mensaje: string
  onReintentar?: () => void
}

function EstadoError({ mensaje, onReintentar }: EstadoErrorProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-8 text-center text-sm text-red-700"
    >
      <p>{mensaje}</p>
      {onReintentar && (
        <button
          type="button"
          onClick={onReintentar}
          className="rounded-lg border border-red-300 px-4 py-1.5 font-medium hover:bg-red-100"
        >
          Reintentar
        </button>
      )}
    </div>
  )
}

export default EstadoError
