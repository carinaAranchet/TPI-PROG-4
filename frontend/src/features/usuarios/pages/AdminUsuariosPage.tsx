import type { ColumnDef } from '@tanstack/react-table'
import { useMemo } from 'react'
import type { Usuario } from '../types/usuario'
import { handleApiError } from '@/shared/api/handleApiError'
import DataTable from '@/shared/components/DataTable'
import EstadoError from '@/shared/components/EstadoError'
import { SkeletonFilas } from '@/shared/components/Skeleton'
import EncabezadoPagina from '@/shared/layout/EncabezadoPagina'
import { formatearFecha } from '@/shared/utils/formato'
import Button from '@/shared/ui/Button'
import { useAuthStore } from '@/store/authStore'
import { useCambiarEstadoUsuario, useUsuarios } from '../hooks/useUsuarios'

function AdminUsuariosPage() {
  const usuarios = useUsuarios()
  const cambiarEstado = useCambiarEstadoUsuario()
  const idSesion = useAuthStore((s) => s.usuario?.id)

  const columnas = useMemo<ColumnDef<Usuario>[]>(
    () => [
      {
        accessorKey: 'username',
        header: 'Usuario',
        cell: ({ row }) => <span className="font-semibold">@{row.original.username}</span>,
      },
      { accessorKey: 'full_name', header: 'Nombre' },
      { accessorKey: 'email', header: 'Email' },
      {
        accessorKey: 'role',
        header: 'Rol',
        cell: ({ row }) => (
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-semibold ${row.original.role === 'admin' ? 'bg-orange-100 text-orange-800' : 'bg-slate-100 text-slate-700'}`}
          >
            {row.original.role}
          </span>
        ),
      },
      {
        id: 'estado',
        header: 'Estado',
        accessorFn: (u) => (u.disabled ? 'Inactivo' : 'Activo'),
        cell: ({ row }) =>
          row.original.disabled ? (
            <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">
              Inactivo
            </span>
          ) : (
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
              Activo
            </span>
          ),
      },
      {
        accessorKey: 'created_at',
        header: 'Alta',
        cell: ({ row }) => formatearFecha(row.original.created_at),
      },
      {
        id: 'acciones',
        header: 'Acciones',
        enableSorting: false,
        cell: ({ row }) => {
          const u = row.original
          const ocupado = cambiarEstado.isPending && cambiarEstado.variables?.id === u.id
          if (u.disabled) {
            return (
              <div className="flex justify-end">
                <Button
                  variante="exito"
                  tamano="sm"
                  cargando={ocupado}
                  onClick={() => cambiarEstado.mutate({ id: u.id, activar: true })}
                >
                  Activar
                </Button>
              </div>
            )
          }
          // El botón Desactivar no se muestra en la fila del usuario de la sesión
          if (u.id === idSesion) {
            return <p className="text-right text-xs text-slate-400">Tu cuenta</p>
          }
          return (
            <div className="flex justify-end">
              <Button
                variante="peligro"
                tamano="sm"
                cargando={ocupado}
                onClick={() => cambiarEstado.mutate({ id: u.id, activar: false })}
              >
                Desactivar
              </Button>
            </div>
          )
        },
      },
    ],
    [cambiarEstado, idSesion],
  )

  return (
    <section>
      <EncabezadoPagina titulo="Usuarios" subtitulo="Activá o desactivá cuentas de usuario." />
      {usuarios.isPending ? (
        <SkeletonFilas />
      ) : usuarios.isError ? (
        <EstadoError
          mensaje={handleApiError(usuarios.error)}
          onReintentar={() => void usuarios.refetch()}
        />
      ) : (
        <DataTable
          datos={usuarios.data}
          columnas={columnas}
          mensajeVacio="No hay usuarios"
          placeholderBusqueda="Buscar usuario, nombre o email…"
        />
      )}
    </section>
  )
}

export default AdminUsuariosPage
