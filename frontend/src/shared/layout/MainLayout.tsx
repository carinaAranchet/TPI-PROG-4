import { Outlet } from 'react-router-dom'
import Toast from '@/shared/components/Toast'
import Navbar from './Navbar'

// Reúne la Navbar y el contenido de la ruta
function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200 py-4 text-center text-xs text-slate-500">
        Food Store · Programación IV · TPI
      </footer>
      <Toast />
    </div>
  )
}

export default MainLayout
