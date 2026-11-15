import { apiFetch } from './apiClient.js'

export async function iniciarSesion(email, password) {
  const datos = await apiFetch('/login', {
    method: 'POST',
    body: { email, password },
  })

  const token = datos.token ?? datos.access_token
  if (!token) throw new Error('El servidor no devolvió un token')

  localStorage.setItem('token', token)
  localStorage.setItem('usuario', JSON.stringify(datos.usuario))
  return datos
}

export async function cerrarSesion() {
  try {
    await apiFetch('/logout', { method: 'POST' })
  } catch {
    // Aunque falle el servidor, cerramos la sesión local
  }
  localStorage.removeItem('token')
  localStorage.removeItem('usuario')
}

export function estaAutenticado() {
  return Boolean(localStorage.getItem('token'))
}

export function usuarioActual() {
  try {
    return JSON.parse(localStorage.getItem('usuario'))
  } catch {
    return null
  }
}

export function esAdmin() {
  return usuarioActual()?.rol === 'admin'
}
