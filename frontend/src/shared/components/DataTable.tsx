import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from '@tanstack/react-table'
import { useState } from 'react'
import EstadoVacio from './EstadoVacio'

interface DataTableProps<T> {
  datos: T[]
  // Columnas con distintos tipos de valor: el valor de cada celda se tipa como unknown
  columnas: ColumnDef<T, unknown>[]
  mensajeVacio: string
  placeholderBusqueda?: string
  tamanoPagina?: number
}

const claseBotonPagina =
  'rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-medium hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50'

// Tabla del panel de administración con TanStack Table: ordenamiento por
// columna, búsqueda global y paginación del lado del cliente.
function DataTable<T>({
  datos,
  columnas,
  mensajeVacio,
  placeholderBusqueda = 'Buscar…',
  tamanoPagina = 10,
}: DataTableProps<T>) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [globalFilter, setGlobalFilter] = useState('')

  const table = useReactTable({
    data: datos,
    columns: columnas,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: tamanoPagina } },
  })

  const filas = table.getRowModel().rows
  const { pageIndex } = table.getState().pagination
  const totalFiltradas = table.getFilteredRowModel().rows.length

  return (
    <div className="flex flex-col gap-4">
      <input
        type="search"
        value={globalFilter}
        onChange={(e) => {
          setGlobalFilter(e.target.value)
          table.setPageIndex(0)
        }}
        placeholder={placeholderBusqueda}
        aria-label={placeholderBusqueda}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-orange-500 focus:ring-2 focus:ring-orange-200 focus:outline-none sm:max-w-xs"
      />

      {filas.length === 0 ? (
        <EstadoVacio
          titulo={globalFilter ? `Sin resultados para "${globalFilter}"` : mensajeVacio}
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
              {table.getHeaderGroups().map((grupo) => (
                <tr key={grupo.id}>
                  {grupo.headers.map((header) => {
                    const orden = header.column.getIsSorted()
                    return (
                      <th key={header.id} className="px-4 py-3 font-semibold whitespace-nowrap">
                        {header.isPlaceholder ? null : header.column.getCanSort() ? (
                          <button
                            type="button"
                            onClick={header.column.getToggleSortingHandler()}
                            className="inline-flex items-center gap-1 uppercase hover:text-slate-800"
                          >
                            {flexRender(header.column.columnDef.header, header.getContext())}
                            <span aria-hidden="true" className="text-slate-400">
                              {orden === 'asc' ? '▲' : orden === 'desc' ? '▼' : '↕'}
                            </span>
                          </button>
                        ) : (
                          flexRender(header.column.columnDef.header, header.getContext())
                        )}
                      </th>
                    )
                  })}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filas.map((fila) => (
                <tr key={fila.id} className="hover:bg-slate-50">
                  {fila.getVisibleCells().map((celda) => (
                    <td key={celda.id} className="px-4 py-3 align-middle text-slate-700">
                      {flexRender(celda.column.columnDef.cell, celda.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {table.getPageCount() > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
          <span>
            {totalFiltradas} registro{totalFiltradas === 1 ? '' : 's'} · página {pageIndex + 1} de{' '}
            {table.getPageCount()}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              className={claseBotonPagina}
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              ← Anterior
            </button>
            <button
              type="button"
              className={claseBotonPagina}
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              Siguiente →
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default DataTable
