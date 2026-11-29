import { useNotificationStore } from '@/store/notificationStore'

function Toast() {
  const notificacion = useNotificationStore((s) => s.notificacion)
  const cerrar = useNotificationStore((s) => s.cerrar)
  if (!notificacion) return null

  const esError = notificacion.tipo === 'error'
  return (
    <div
      key={notificacion.id}
      role={esError ? 'alert' : 'status'}
      className={`fixed right-4 bottom-4 z-40 flex max-w-sm items-start gap-3 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg ${esError ? 'bg-red-600' : 'bg-emerald-600'}`}
    >
      <span>{notificacion.mensaje}</span>
      <button
        type="button"
        onClick={cerrar}
        aria-label="Cerrar aviso"
        className="leading-none opacity-80 hover:opacity-100"
      >
        ×
      </button>
    </div>
  )
}

export default Toast
