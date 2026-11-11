export async function descargarExcel(ruta, nombreArchivo, parametros = {}) {
  const token = localStorage.getItem('token')

  // Solo manda los parámetros que tengan valor (por ejemplo, las fechas)
  const consulta = new URLSearchParams()
  Object.entries(parametros).forEach(([clave, valor]) => {
    if (valor) consulta.set(clave, valor)
  })
  const texto = consulta.toString()

  const respuesta = await fetch(`/api${ruta}${texto ? `?${texto}` : ''}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
  })

  if (respuesta.status === 401) {
    localStorage.removeItem('token')
    window.location.href = '/admin/login'
    return
  }
  if (!respuesta.ok) throw new Error('No se pudo descargar el archivo')

  // Convierte la respuesta en archivo y dispara la descarga
  const archivo = await respuesta.blob()
  const url = URL.createObjectURL(archivo)
  const enlace = document.createElement('a')
  enlace.href = url
  enlace.download = nombreArchivo
  enlace.click()
  URL.revokeObjectURL(url)
}