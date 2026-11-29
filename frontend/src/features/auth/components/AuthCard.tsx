import type { ReactNode } from 'react'
import Card from '@/shared/ui/Card'

interface AuthCardProps {
  titulo: string
  subtitulo: string
  pie: ReactNode
  children: ReactNode
}

function AuthCard({ titulo, subtitulo, pie, children }: AuthCardProps) {
  return (
    <div className="flex justify-center py-6">
      <Card className="w-full max-w-md p-8">
        <h1 className="text-2xl font-bold text-slate-900">{titulo}</h1>
        <p className="mt-1 text-sm text-slate-500">{subtitulo}</p>
        {children}
        <p className="mt-6 text-center text-sm text-slate-600">{pie}</p>
      </Card>
    </div>
  )
}

export default AuthCard
