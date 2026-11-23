import { apiFetch , apiBlob} from './apiClient.js'

const ESTADOS = {
  pendiente: 'Pendiente',
  confirmada: 'Confirmada',
  rechazada: 'Rechazada',
}

// Traduce una donación de la API al formato que usa el panel
function deApi(d) {
  return {
    id: d.id,
    donanteId: d.donante_id,
    donante: d.donante?.nombre ?? '—',
    monto: Number(d.monto),
    moneda: d.moneda,
    metodo: d.metodo_pago?.nombre ?? '—',
    estado: ESTADOS[d.estado] ?? d.estado,
    fecha: d.created_at?.slice(0, 10) ?? '',
    origen: d.utm_campaign || 'Directo',
    campana: d.utm_campaign ?? '', // para filtrar por campaña
    metodoPagoId: d.metodo_pago_id ?? null,
    referencia: d.referencia ?? '',
    tieneComprobante: Boolean(d.comprobante_ruta) // para mostrar el botón de descargar comprobante 
  }
}

export async function obtenerDonaciones() {
  // por_pagina=100 es temporal, hasta implementar la paginación
  const respuesta = await apiFetch('/admin/donaciones?por_pagina=100')
  return respuesta.data.map(deApi)
}

export async function crearDonacion(datos) {
  const respuesta = await apiFetch('/admin/donaciones', {
    method: 'POST',
    body: datos,
  })
  return deApi(respuesta)
}
export async function cambiarEstadoDonacion(id, estado) {
  // estado: 'confirmada' o 'rechazada' (minúscula, como valida el backend)
  return apiFetch(`/donaciones/${id}/estado`, {
    method: 'PATCH',
    body: { estado },
  })
}

export async function obtenerMetodosPago() {
  return apiFetch('/metodos-pago')
}

export async function actualizarDonacion(id, datos) {
  const respuesta = await apiFetch(`/admin/donaciones/${id}`, {
    method: 'PUT',
    body: datos,
  })
  return deApi(respuesta)
}

// Función para obtener el comprobante de una donación
export async function obtenerComprobante(id) {
  const blob = await apiBlob(`/admin/donaciones/${id}/comprobante`)
  return { url: URL.createObjectURL(blob), tipo: blob.type }
}