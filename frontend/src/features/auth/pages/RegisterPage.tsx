import { useForm } from '@tanstack/react-form'
import { useMutation } from '@tanstack/react-query'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { handleApiError } from '@/shared/api/handleApiError'
import Button from '@/shared/ui/Button'
import { Campo, claseInput, ErrorFormulario } from '@/shared/ui/Input'
import { useAuthStore } from '@/store/authStore'
import { register } from '../api/auth'
import AuthCard from '../components/AuthCard'
import type { UserCreate } from '../types/auth'

interface ValoresRegistro extends UserCreate {
  confirmar: string
}

const VALORES_INICIALES: ValoresRegistro = {
  username: '',
  full_name: '',
  email: '',
  password: '',
  confirmar: '',
}

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const USERNAME_VALIDO = /^[a-zA-Z0-9_.-]+$/

type NombreCampo = keyof ValoresRegistro

interface DefinicionCampo {
  name: NombreCampo
  etiqueta: string
  tipo: 'text' | 'email' | 'password'
  autoComplete: string
  validar: (valor: string, valores: ValoresRegistro) => string | undefined
}

const CAMPOS: DefinicionCampo[] = [
  {
    name: 'full_name',
    etiqueta: 'Nombre completo',
    tipo: 'text',
    autoComplete: 'name',
    validar: (v) => (v.trim() ? undefined : 'El nombre es obligatorio'),
  },
  {
    name: 'username',
    etiqueta: 'Nombre de usuario',
    tipo: 'text',
    autoComplete: 'username',
    validar: (v) => {
      if (v.trim().length < 3) return 'Mínimo 3 caracteres'
      if (v.length > 50) return 'Máximo 50 caracteres'
      if (!USERNAME_VALIDO.test(v.trim())) return 'Solo letras, números, punto, guion y guion bajo'
      return undefined
    },
  },
  {
    name: 'email',
    etiqueta: 'Email',
    tipo: 'email',
    autoComplete: 'email',
    validar: (v) => (EMAIL_VALIDO.test(v.trim()) ? undefined : 'Ingresá un email válido'),
  },
  {
    name: 'password',
    etiqueta: 'Contraseña',
    tipo: 'password',
    autoComplete: 'new-password',
    validar: (v) => {
      if (v.length < 8) return 'Mínimo 8 caracteres'
      if (v.length > 72) return 'Máximo 72 caracteres'
      return undefined
    },
  },
  {
    name: 'confirmar',
    etiqueta: 'Repetir contraseña',
    tipo: 'password',
    autoComplete: 'new-password',
    validar: (v, valores) => (v === valores.password ? undefined : 'Las contraseñas no coinciden'),
  },
]

function RegisterPage() {
  const usuario = useAuthStore((s) => s.usuario)
  const navigate = useNavigate()

  const mutation = useMutation({ mutationFn: (datos: UserCreate) => register(datos) })

  const form = useForm({
    defaultValues: VALORES_INICIALES,
    onSubmit: async ({ value }) => {
      const creado = await mutation.mutateAsync({
        username: value.username.trim(),
        full_name: value.full_name.trim(),
        email: value.email.trim().toLowerCase(),
        password: value.password,
      })
      navigate('/login', { replace: true, state: { registrado: creado.username } })
    },
  })

  if (usuario) return <Navigate to="/" replace />

  return (
    <AuthCard
      titulo="Crear cuenta"
      subtitulo="Registrate para hacer tus pedidos."
      pie={
        <>
          ¿Ya tenés cuenta?{' '}
          <Link to="/login" className="font-semibold text-orange-700 hover:underline">
            Iniciá sesión
          </Link>
        </>
      }
    >
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          e.stopPropagation()
          void form.handleSubmit().catch(() => undefined)
        }}
        className="mt-6 flex flex-col gap-4"
      >
        {CAMPOS.map((campo) => (
          <form.Field
            key={campo.name}
            name={campo.name}
            validators={{
              onChange: ({ value, fieldApi }) => campo.validar(value, fieldApi.form.state.values),
              // "confirmar" se revalida cuando cambia la contraseña
              ...(campo.name === 'confirmar' ? { onChangeListenTo: ['password'] } : {}),
            }}
          >
            {(field) => (
              <Campo
                id={field.name}
                etiqueta={campo.etiqueta}
                errores={field.state.meta.errors}
                mostrarErrores={field.state.meta.isTouched}
              >
                <input
                  id={field.name}
                  name={field.name}
                  type={campo.tipo}
                  autoComplete={campo.autoComplete}
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                  className={claseInput}
                />
              </Campo>
            )}
          </form.Field>
        ))}

        <ErrorFormulario mensaje={mutation.isError ? handleApiError(mutation.error) : null} />

        <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting] as const}>
          {([canSubmit, isSubmitting]) => (
            <Button type="submit" disabled={!canSubmit} cargando={isSubmitting} className="w-full">
              {isSubmitting ? 'Creando cuenta…' : 'Crear cuenta'}
            </Button>
          )}
        </form.Subscribe>
      </form>
    </AuthCard>
  )
}

export default RegisterPage
