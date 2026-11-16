import { apiFetch } from './apiClient.js'

function deApi(d) {
  return {
    id: d.id,
    nombre: d.nombre,
    tipo: d.tipo_persona === 'empresa' ? 'Empresa' : 'Particular',
    correo: d.correo,
    telefono: d.telefono ?? '',
    ciudad: d.ciudad ?? '',
    donaciones: d.donaciones_count ?? 0,
  }
}

export async function obtenerDonantes() {
  const respuesta = await apiFetch('/admin/donantes?por_pagina=100')
  const lista = respuesta.data ?? respuesta
  return lista.map(deApi)
}

export async function crearDonante(datos) {
  const respuesta = await apiFetch('/admin/donantes', {
    method: 'POST',
    body: {
      ...datos,
      tipo_persona: String(datos.tipo_persona || 'Particular').toLowerCase(),
    },
  })
  return deApi(respuesta)
}

export async function actualizarDonante(id, datos) {
  const respuesta = await apiFetch(`/admin/donantes/${id}`, {
    method: 'PUT',
    body: {
      ...datos,
      tipo_persona: String(datos.tipo_persona || 'Particular').toLowerCase(),
    },
  })
  return deApi(respuesta)
}