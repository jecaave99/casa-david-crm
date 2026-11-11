export async function apiFetch(ruta, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('token')

  const headers = { Accept: 'application/json' }
  if (body) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  const respuesta = await fetch(`/api${ruta}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  // Sesión vencida (pero no cuando el 401 viene de un login fallido)
  if (respuesta.status === 401 && ruta !== '/login') {
    localStorage.removeItem('token')
    window.location.href = '/admin/login'
    throw new Error('Sesión expirada')
  }

  const datos = await respuesta.json().catch(() => null)

  if (!respuesta.ok) {
    const error = new Error(datos?.message || datos?.mensaje || 'Error en la solicitud')
    error.status = respuesta.status
    error.errores = datos?.errors
    throw error
  }

  return datos
}