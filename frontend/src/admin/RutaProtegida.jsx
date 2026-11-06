import { Navigate, Outlet } from 'react-router-dom'
import { estaAutenticado } from './services/authService.js'

export default function RutaProtegida() {
  return estaAutenticado() ? <Outlet /> : <Navigate to="/admin/login" replace />
}