import { useForm } from '@tanstack/react-form'
import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { handleApiError } from '@/shared/api/handleApiError'
import Button from '@/shared/ui/Button'
import { Campo, claseInput, ErrorFormulario } from '@/shared/ui/Input'
import { useAuthStore } from '@/store/authStore'
import AuthCard from '../components/AuthCard'
import type { LoginCredentials } from '../types/auth'

interface EstadoNavegacion {
  desde?: string
  registrado?: string
}

function LoginPage() {
  const usuario = useAuthStore((s) => s.usuario)
  const cargando = useAuthStore((s) => s.cargando)
  const login = useAuthStore((s) => s.login)
  const navigate = useNavigate()
  const estado = (useLocation().state ?? {}) as EstadoNavegacion
  const [error, setError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: { username: estado.registrado ?? '', password: '' } satisfies LoginCredentials,
    onSubmit: async ({ value }) => {
      setError(null)
      try {
        const sesion = await login({ username: value.username.trim(), password: value.password })
        const destino = estado.desde ?? (sesion.role === 'admin' ? '/admin' : '/')
        navigate(destino, { replace: true })
      } catch (e) {
        setError(handleApiError(e))
      }
    },
  })

  // Con sesión iniciada no tiene sentido mostrar el login
  if (!cargando && usuario) return <Navigate to="/" replace />

  return (
    <AuthCard
      titulo="Iniciar sesión"
      subtitulo="Ingresá con tu nombre de usuario y tu contraseña."
      pie={
        <>
          ¿No tenés cuenta?{' '}
          <Link to="/register" className="font-semibold text-orange-700 hover:underline">
            Registrate
          </Link>
        </>
      }
    >
      {estado.registrado && (
        <p className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          ¡Cuenta creada! Ya podés iniciar sesión.
        </p>
      )}

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          e.stopPropagation()
          void form.handleSubmit()
        }}
        className="mt-6 flex flex-col gap-4"
      >
        <form.Field
          name="username"
          validators={{
            onChange: ({ value }) => (value.trim() ? undefined : 'El usuario es obligatorio'),
          }}
        >
          {(field) => (
            <Campo
              id={field.name}
              etiqueta="Usuario"
              errores={field.state.meta.errors}
              mostrarErrores={field.state.meta.isTouched}
            >
              <input
                id={field.name}
                name={field.name}
                autoComplete="username"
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

        <form.Field
          name="password"
          validators={{
            onChange: ({ value }) => (value ? undefined : 'La contraseña es obligatoria'),
          }}
        >
          {(field) => (
            <Campo
              id={field.name}
              etiqueta="Contraseña"
              errores={field.state.meta.errors}
              mostrarErrores={field.state.meta.isTouched}
            >
              <input
                id={field.name}
                name={field.name}
                type="password"
                autoComplete="current-password"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                className={claseInput}
              />
            </Campo>
          )}
        </form.Field>

        <ErrorFormulario mensaje={error} />

        <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting] as const}>
          {([canSubmit, isSubmitting]) => (
            <Button type="submit" disabled={!canSubmit} cargando={isSubmitting} className="w-full">
              {isSubmitting ? 'Ingresando…' : 'Ingresar'}
            </Button>
          )}
        </form.Subscribe>
      </form>
    </AuthCard>
  )
}

export default LoginPage
