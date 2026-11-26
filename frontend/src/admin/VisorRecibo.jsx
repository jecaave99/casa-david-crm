import { apiFetch } from './apiClient.js'

// Consultar los recibos registrados en el panel.
export async function obtenerRecibos() {
  const respuesta = await apiFetch('/admin/recibos')

  return respuesta.data.map((r) => ({
    id: r.id,
    donacionId: r.donacion_id,
    numero: r.numero ?? '—',
    fecha: r.fecha_emision,
    donante: r.donante_nombre,
    documento: r.documento_numero
      ? `${r.documento_tipo ?? 'Documento'}: ${r.documento_numero}`
      : 'No proporcionado',
    monto: Number(r.monto),
    moneda: r.moneda,
    pendiente: r.estado === 'pendiente',
  }))
}

// Generar el PDF de un recibo.
export async function generarRecibo(id) {
  return apiFetch(`/admin/recibos/${id}/generar`, {
    method: 'POST',
  })
}

// Pedir el PDF de un recibo a la API y devolverlo como archivo (blob).
async function pedirPdfRecibo(id) {
  const token = localStorage.getItem('token')

  const respuesta = await fetch(
    `/api/admin/recibos/${id}/descargar`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/pdf, application/json',
      },
    }
  )

  if (respuesta.status === 401) {
    localStorage.removeItem('token')
    window.location.href = '/admin/login'
    throw new Error('Sesión expirada')
  }

  if (!respuesta.ok) {
    const error = await respuesta.json().catch(() => null)
    throw new Error(error?.message || 'No se pudo cargar el recibo.')
  }

  return respuesta.blob()
}

// Obtener el PDF para mostrarlo en pantalla (sin descargarlo).
export async function verRecibo(id) {
  const archivo = await pedirPdfRecibo(id)
  return { url: URL.createObjectURL(archivo) }
}

// Descargar el PDF de un recibo específico.
export async function descargarRecibo(id, numero) {
  const archivo = await pedirPdfRecibo(id)
  const url = URL.createObjectURL(archivo)
  const enlace = document.createElement('a')

  enlace.href = url
  enlace.download = `${numero}.pdf`
  document.body.appendChild(enlace)
  enlace.click()
  enlace.remove()

  URL.revokeObjectURL(url)
}