import { useForm } from '@tanstack/react-form'
import Button from '@/shared/ui/Button'
import { Campo, claseInput, ErrorFormulario } from '@/shared/ui/Input'
import type { ProductoRead, ProductoStockUpdate } from '../types/producto'

interface StockFormProps {
  producto: ProductoRead
  onGuardar: (datos: ProductoStockUpdate) => Promise<unknown>
  onCancelar: () => void
  errorServidor: string | null
}

function validarStock({ value }: { value: string }): string | undefined {
  if (value.trim() === '') return 'El stock es obligatorio'
  const numero = Number(value)
  if (!Number.isInteger(numero)) return 'Debe ser un número entero'
  if (numero < 0) return 'No puede ser negativo'
  return undefined
}

// PATCH /productos/{id}/stock: actualiza stock y disponibilidad
function StockForm({ producto, onGuardar, onCancelar, errorServidor }: StockFormProps) {
  const form = useForm({
    defaultValues: { stock: String(producto.stock), disponible: producto.disponible },
    onSubmit: async ({ value }) => {
      await onGuardar({ stock: Number(value.stock), disponible: value.disponible })
    },
  })

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        void form.handleSubmit().catch(() => undefined)
      }}
      className="flex flex-col gap-4"
    >
      <p className="text-sm text-slate-600">
        Producto: <strong>{producto.nombre}</strong>
      </p>
      <form.Field name="stock" validators={{ onChange: validarStock }}>
        {(field) => (
          <Campo
            id="stock-nuevo"
            etiqueta="Stock"
            errores={field.state.meta.errors}
            mostrarErrores={field.state.meta.isTouched}
          >
            <input
              id="stock-nuevo"
              type="number"
              min={0}
              step={1}
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
              className={claseInput}
              autoFocus
            />
          </Campo>
        )}
      </form.Field>
      <form.Field name="disponible">
        {(field) => (
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={field.state.value}
              onChange={(e) => field.handleChange(e.target.checked)}
              className="h-4 w-4 accent-orange-600"
            />
            Disponible para la venta
          </label>
        )}
      </form.Field>

      <ErrorFormulario mensaje={errorServidor} />

      <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting] as const}>
        {([canSubmit, isSubmitting]) => (
          <div className="mt-2 flex justify-end gap-3">
            <Button variante="secundario" onClick={onCancelar}>
              Cancelar
            </Button>
            <Button type="submit" disabled={!canSubmit} cargando={isSubmitting}>
              Actualizar stock
            </Button>
          </div>
        )}
      </form.Subscribe>
    </form>
  )
}

export default StockForm
