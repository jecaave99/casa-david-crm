import { useEffect } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { cerrarSesion, estaAutenticado, esAdmin } from './services/authService.js'

// Minutos sin actividad (mouse, teclado, scroll o toque) antes de cerrar la sesión
const MINUTOS_INACTIVIDAD = 30

const EVENTOS_ACTIVIDAD = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart']

// soloAdmin: pantallas que marketing no puede ver
export default function RutaProtegida({ soloAdmin = false }) {
  const autenticado = estaAutenticado()

  // Cierra la sesión por inactividad. Solo corre en la ruta principal,
  // no en la ruta anidada de soloAdmin, para no tener dos temporizadores.
  useEffect(() => {
    if (!autenticado || soloAdmin) return undefined

    let temporizador
    const reiniciar = () => {
      clearTimeout(temporizador)
      temporizador = setTimeout(async () => {
        await cerrarSesion()
        window.location.href = '/admin/login'
      }, MINUTOS_INACTIVIDAD * 60 * 1000)
    }

    EVENTOS_ACTIVIDAD.forEach((evento) => window.addEventListener(evento, reiniciar))
    reiniciar()

    return () => {
      clearTimeout(temporizador)
      EVENTOS_ACTIVIDAD.forEach((evento) => window.removeEventListener(evento, reiniciar))
    }
  }, [autenticado, soloAdmin])

  if (!autenticado) return <Navigate to="/admin/login" replace />
  if (soloAdmin && !esAdmin()) return <Navigate to="/admin" replace />
  return <Outlet />
}