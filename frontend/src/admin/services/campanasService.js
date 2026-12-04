import { apiFetch } from './apiClient.js'

function deApi(c) {
  return {
    id: c.id,
    nombre: c.nombre,
    fuente: c.utm_source ?? '',
    medio: c.utm_medium ?? '',
    codigo: c.utm_campaign,
    activa: Boolean(c.activa),
    donaciones: c.donaciones_count ?? 0,
    confirmadas: c.confirmadas_count ?? 0,
    total: Number(c.donaciones_sum_monto ?? 0),
    totalConfirmado: Number(c.monto_confirmado ?? 0),
    
  }
}

export async function obtenerCampanas() {
  const respuesta = await apiFetch('/admin/campanas?por_pagina=100')
  return respuesta.data.map(deApi)
}

export async function crearCampana(datos) {
  const respuesta = await apiFetch('/admin/campanas', {
    method: 'POST',
    body: datos,
  })
  return deApi(respuesta)
}

export async function actualizarCampana(id, datos) {
  await apiFetch(`/admin/campanas/${id}`, { method: 'PUT', body: datos })
}

export async function eliminarCampana(id) {
  await apiFetch(`/admin/campanas/${id}`, { method: 'DELETE' })
}