import { apiFetch } from './apiClient.js'

function claveLocal(texto) { // Convierte una fecha de la API  a un formato YYYY-MM-DD para poder ordenar por fecha de registro
  if (!texto) return ''
  const f = new Date(texto)
  return `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`
}



function deApi(d) {
  return {
    id: d.id,
    nombre: d.nombre,
    tipo: d.tipo_persona === 'empresa' ? 'Empresa' : 'Particular',
    correo: d.correo,
    telefono: d.telefono ?? '',
    ciudad: d.ciudad ?? '',
    donaciones: d.donaciones_count ?? 0,
    registro: claveLocal(d.created_at), // para ordenar por fecha de registro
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

const ESTADOS = { pendiente: 'Pendiente', confirmada: 'Confirmada', rechazada: 'Rechazada' }// Traduce una donación de la API al formato que usa el panel

export async function obtenerDonante(id) {
  const d = await apiFetch(`/admin/donantes/${id}`)
  return {
    ...deApi(d),
    ciudad: d.ciudad ?? '',
    direccion: d.direccion ?? '',
    tipoDocumento: d.tipo_documento ?? '',
    numeroDocumento: d.numero_documento ?? '',
    notas: d.notas ?? '',
    registro: d.created_at?.slice(0, 10) ?? '',
    historial: (d.donaciones ?? []).map((x) => ({
      id: x.id,
      monto: Number(x.monto),
      estado: ESTADOS[x.estado] ?? x.estado,
      fecha: x.created_at?.slice(0, 10) ?? '',
      referencia: x.referencia ?? '',
      tieneComprobante: Boolean(x.comprobante_ruta),
    })),
  }
}