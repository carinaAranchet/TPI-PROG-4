import { useForm } from '@tanstack/react-form'
import Button from '@/shared/ui/Button'
import { Campo, claseInput, ErrorFormulario } from '@/shared/ui/Input'
import { NOMBRE_FORMA_PAGO, type FormaPago } from '../types/pedido'

export interface DatosCheckout {
  direccion_entrega: string
  forma_pago: FormaPago
  notas: string
}

interface CheckoutFormProps {
  onConfirmar: (datos: DatosCheckout) => Promise<void>
  errorServidor: string | null
}

const FORMAS_PAGO: FormaPago[] = ['EFECTIVO', 'TRANSFERENCIA']

// RN-06: dirección de 5 a 200 caracteres y forma de pago EFECTIVO o TRANSFERENCIA
function validarDireccion({ value }: { value: string }): string | undefined {
  const largo = value.trim().length
  if (largo === 0) return 'La dirección es obligatoria'
  if (largo < 5) return 'Mínimo 5 caracteres'
  if (largo > 200) return 'Máximo 200 caracteres'
  return undefined
}

function CheckoutForm({ onConfirmar, errorServidor }: CheckoutFormProps) {
  const form = useForm({
    defaultValues: {
      direccion_entrega: '',
      forma_pago: 'EFECTIVO',
      notas: '',
    } as DatosCheckout,
    onSubmit: async ({ value }) => {
      await onConfirmar(value)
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
      className="flex flex-col gap-5"
    >
      <form.Field
        name="direccion_entrega"
        validators={{ onChange: validarDireccion, onBlur: validarDireccion }}
      >
        {(field) => (
          <Campo
            id={field.name}
            etiqueta="Dirección de entrega"
            errores={field.state.meta.errors}
            mostrarErrores={field.state.meta.isTouched}
            ayuda="Calle, número, piso/depto y localidad."
          >
            <input
              id={field.name}
              name={field.name}
              autoComplete="street-address"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
              placeholder="Av. San Martín 1234, Mendoza"
              className={claseInput}
            />
          </Campo>
        )}
      </form.Field>

      <form.Field name="forma_pago">
        {(field) => (
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1.5 text-sm font-medium text-slate-700">Forma de pago</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {FORMAS_PAGO.map((forma) => (
                <label
                  key={forma}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm font-medium ${field.state.value === forma ? 'border-orange-500 bg-orange-50 text-orange-900' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'}`}
                >
                  <input
                    type="radio"
                    name={field.name}
                    value={forma}
                    checked={field.state.value === forma}
                    onChange={() => field.handleChange(forma)}
                    className="accent-orange-600"
                  />
                  {forma === 'EFECTIVO' ? '💵' : '🏦'} {NOMBRE_FORMA_PAGO[forma]}
                </label>
              ))}
            </div>
            <p className="text-xs text-slate-500">
              El pago es manual: se abona al recibir el pedido o por transferencia.
            </p>
          </fieldset>
        )}
      </form.Field>

      <form.Field
        name="notas"
        validators={{
          onChange: ({ value }) => (value.length > 500 ? 'Máximo 500 caracteres' : undefined),
        }}
      >
        {(field) => (
          <Campo
            id={field.name}
            etiqueta="Notas (opcional)"
            errores={field.state.meta.errors}
            mostrarErrores={field.state.meta.isTouched}
          >
            <textarea
              id={field.name}
              name={field.name}
              rows={3}
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              placeholder="Ej.: tocar timbre 2B, sin cebolla…"
              className={claseInput}
            />
          </Campo>
        )}
      </form.Field>

      <ErrorFormulario mensaje={errorServidor} />

      <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting] as const}>
        {([canSubmit, isSubmitting]) => (
          <Button type="submit" disabled={!canSubmit} cargando={isSubmitting} className="w-full">
            {isSubmitting ? 'Confirmando…' : 'Confirmar pedido'}
          </Button>
        )}
      </form.Subscribe>
    </form>
  )
}

export default CheckoutForm
