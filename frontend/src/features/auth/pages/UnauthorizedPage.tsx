import { Link } from 'react-router-dom'
import Card from '@/shared/ui/Card'

function UnauthorizedPage() {
  return (
    <div className="flex justify-center py-10">
      <Card className="max-w-md p-8 text-center">
        <p aria-hidden="true" className="text-5xl">
          🔒
        </p>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Sin permiso</h1>
        <p className="mt-2 text-sm text-slate-600">
          Tu usuario no tiene permisos para ver esta sección.
        </p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700"
        >
          Volver al inicio
        </Link>
      </Card>
    </div>
  )
}

export default UnauthorizedPage
