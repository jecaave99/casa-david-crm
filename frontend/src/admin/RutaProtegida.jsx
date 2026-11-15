import { Navigate, Outlet } from 'react-router-dom'
import { estaAutenticado, esAdmin } from './services/authService.js'

// soloAdmin: pantallas que marketing no puede ver
export default function RutaProtegida({ soloAdmin = false }) {
  if (!estaAutenticado()) return <Navigate to="/admin/login" replace />
  if (soloAdmin && !esAdmin()) return <Navigate to="/admin" replace />
  return <Outlet />
}
