import { useForm } from '@tanstack/react-form'
import Button from '@/shared/ui/Button'
import { Campo, claseInput, ErrorFormulario } from '@/shared/ui/Input'
import type { CategoriaCreate, CategoriaRead } from '../types/categoria'

interface CategoriaFormProps {
  // Si llega una categoría, el formulario edita; si no, crea
  categoria: CategoriaRead | null
  onGuardar: (datos: CategoriaCreate) => Promise<unknown>
  onCancelar: () => void
  errorServidor: string | null
}

function validarNombre({ value }: { value: string }): string | undefined {
  const largo = value.trim().length
  if (largo < 2) return 'Mínimo 2 caracteres'
  if (largo > 100) return 'Máximo 100 caracteres'
  return undefined
}

function CategoriaForm({ categoria, onGuardar, onCancelar, errorServidor }: CategoriaFormProps) {
  const form = useForm({
    defaultValues: {
      nombre: categoria?.nombre ?? '',
      descripcion: categoria?.descripcion ?? '',
    },
    onSubmit: async ({ value }) => {
      await onGuardar({
        nombre: value.nombre.trim(),
        descripcion: value.descripcion.trim() || null,
      })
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
      <form.Field name="nombre" validators={{ onChange: validarNombre, onBlur: validarNombre }}>
        {(field) => (
          <Campo
            id={field.name}
            etiqueta="Nombre"
            errores={field.state.meta.errors}
            mostrarErrores={field.state.meta.isTouched}
          >
            <input
              id={field.name}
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

      <form.Field name="descripcion">
        {(field) => (
          <Campo id={field.name} etiqueta="Descripción (opcional)">
            <textarea
              id={field.name}
              rows={3}
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              className={claseInput}
            />
          </Campo>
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
              Guardar
            </Button>
          </div>
        )}
      </form.Subscribe>
    </form>
  )
}

export default CategoriaForm
