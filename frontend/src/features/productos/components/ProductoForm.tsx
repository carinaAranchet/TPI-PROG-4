import { useForm } from '@tanstack/react-form'
import type { CategoriaRead } from '@/features/categorias/types/categoria'
import Button from '@/shared/ui/Button'
import { Campo, claseInput, ErrorFormulario } from '@/shared/ui/Input'
import type { ProductoCreate, ProductoRead } from '../types/producto'

interface ProductoFormProps {
  producto: ProductoRead | null
  categorias: CategoriaRead[]
  onGuardar: (datos: ProductoCreate) => Promise<unknown>
  onCancelar: () => void
  errorServidor: string | null
}

interface ValoresProducto {
  nombre: string
  descripcion: string
  categoria_id: string
  precio_base: string
  stock: string
  imagen_url: string
  disponible: boolean
}

function numeroNoNegativo(etiqueta: string, entero: boolean) {
  return ({ value }: { value: string }): string | undefined => {
    if (value.trim() === '') return `${etiqueta} es obligatorio`
    const numero = Number(value)
    if (!Number.isFinite(numero)) return 'Ingresá un número'
    if (numero < 0) return 'No puede ser negativo'
    if (entero && !Number.isInteger(numero)) return 'Debe ser un número entero'
    return undefined
  }
}

const validarPrecio = numeroNoNegativo('El precio', false)
const validarStock = numeroNoNegativo('El stock', true)

function validarUrl({ value }: { value: string }): string | undefined {
  if (!value.trim()) return undefined
  try {
    const url = new URL(value.trim())
    return url.protocol === 'http:' || url.protocol === 'https:' ? undefined : 'URL inválida'
  } catch {
    return 'Ingresá una URL válida (https://…)'
  }
}

function ProductoForm({
  producto,
  categorias,
  onGuardar,
  onCancelar,
  errorServidor,
}: ProductoFormProps) {
  const form = useForm({
    defaultValues: {
      nombre: producto?.nombre ?? '',
      descripcion: producto?.descripcion ?? '',
      categoria_id: producto ? String(producto.categoria_id) : '',
      precio_base: producto ? String(producto.precio_base) : '',
      stock: producto ? String(producto.stock) : '0',
      imagen_url: producto?.imagen_url ?? '',
      disponible: producto?.disponible ?? true,
    } satisfies ValoresProducto,
    onSubmit: async ({ value }) => {
      await onGuardar({
        nombre: value.nombre.trim(),
        descripcion: value.descripcion.trim() || null,
        categoria_id: Number(value.categoria_id),
        precio_base: Number(value.precio_base),
        stock: Number(value.stock),
        imagen_url: value.imagen_url.trim() || null,
        disponible: value.disponible,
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
      className="grid gap-4 sm:grid-cols-2"
    >
      <div className="sm:col-span-2">
        <form.Field
          name="nombre"
          validators={{
            onChange: ({ value }) => (value.trim() ? undefined : 'El nombre es obligatorio'),
          }}
        >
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
      </div>

      <form.Field
        name="categoria_id"
        validators={{ onChange: ({ value }) => (value ? undefined : 'Elegí una categoría') }}
      >
        {(field) => (
          <Campo
            id={field.name}
            etiqueta="Categoría"
            errores={field.state.meta.errors}
            mostrarErrores={field.state.meta.isTouched}
          >
            <select
              id={field.name}
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
              className={claseInput}
            >
              <option value="">Elegí una categoría…</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </Campo>
        )}
      </form.Field>

      <form.Field name="precio_base" validators={{ onChange: validarPrecio, onBlur: validarPrecio }}>
        {(field) => (
          <Campo
            id={field.name}
            etiqueta="Precio ($)"
            errores={field.state.meta.errors}
            mostrarErrores={field.state.meta.isTouched}
          >
            <input
              id={field.name}
              type="number"
              min={0}
              step="0.01"
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
              className={claseInput}
            />
          </Campo>
        )}
      </form.Field>

      <form.Field name="stock" validators={{ onChange: validarStock, onBlur: validarStock }}>
        {(field) => (
          <Campo
            id={field.name}
            etiqueta="Stock"
            errores={field.state.meta.errors}
            mostrarErrores={field.state.meta.isTouched}
          >
            <input
              id={field.name}
              type="number"
              min={0}
              step={1}
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
              className={claseInput}
            />
          </Campo>
        )}
      </form.Field>

      <form.Field name="disponible">
        {(field) => (
          <label className="flex items-center gap-2 self-end pb-2 text-sm font-medium text-slate-700">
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

      <div className="sm:col-span-2">
        <form.Field name="imagen_url" validators={{ onChange: validarUrl }}>
          {(field) => (
            <Campo
              id={field.name}
              etiqueta="URL de la imagen (opcional)"
              errores={field.state.meta.errors}
              mostrarErrores={field.state.meta.isTouched}
            >
              <input
                id={field.name}
                type="url"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                placeholder="https://…"
                className={claseInput}
              />
            </Campo>
          )}
        </form.Field>
      </div>

      <div className="sm:col-span-2">
        <form.Field name="descripcion">
          {(field) => (
            <Campo id={field.name} etiqueta="Descripción (opcional)">
              <textarea
                id={field.name}
                rows={2}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                className={claseInput}
              />
            </Campo>
          )}
        </form.Field>
      </div>

      <div className="sm:col-span-2">
        <ErrorFormulario mensaje={errorServidor} />
      </div>

      <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting] as const}>
        {([canSubmit, isSubmitting]) => (
          <div className="flex justify-end gap-3 sm:col-span-2">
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

export default ProductoForm
