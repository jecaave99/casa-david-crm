import { apiFetch } from './apiClient.js'

const TIPOS = {
  transferencia: 'Transferencia',
  link_pago: 'Link de pago',
}

function deApi(m) {
  return {
    ...m,
    tipoTexto: TIPOS[m.tipo] ?? m.tipo,
    detalle: m.tipo === 'transferencia' ? `${m.banco ?? ''} · ${m.numero_cuenta ?? ''}` : m.url_pago ?? '—',
    donaciones: m.donaciones_count ?? 0,
  }
}

// Si es link de pago no se mandan los datos bancarios, y al revés
export function aApi(datos) {
  const tipo = datos.tipo === 'Link de pago' ? 'link_pago' : 'transferencia'
  const esTransferencia = tipo === 'transferencia'

  return {
    nombre: datos.nombre,
    tipo,
    moneda: datos.moneda,
    banco: esTransferencia ? datos.banco || null : null,
    numero_cuenta: esTransferencia ? datos.numero_cuenta || null : null,
    tipo_cuenta: esTransferencia ? String(datos.tipo_cuenta).toLowerCase() : null,
    titular: esTransferencia ? datos.titular || null : null,
    url_pago: esTransferencia ? null : datos.url_pago || null,
    instrucciones: datos.instrucciones || null,
    activo: datos.activo,
  }
}

export function aFormulario(m) {
  return {
    nombre: m.nombre,
    tipo: TIPOS[m.tipo],
    moneda: m.moneda,
    banco: m.banco ?? '',
    numero_cuenta: m.numero_cuenta ?? '',
    tipo_cuenta: m.tipo_cuenta === 'cheques' ? 'Cheques' : 'Ahorro',
    titular: m.titular ?? '',
    url_pago: m.url_pago ?? '',
    instrucciones: m.instrucciones ?? '',
    activo: m.activo,
  }
}

export async function listarMetodosPago() {
  const respuesta = await apiFetch('/admin/metodos-pago?por_pagina=100')
  return (respuesta.data ?? respuesta).map(deApi)
}

export async function crearMetodoPago(datos) {
  const respuesta = await apiFetch('/admin/metodos-pago', { method: 'POST', body: datos })
  return deApi(respuesta)
}

export async function actualizarMetodoPago(id, datos) {
  const respuesta = await apiFetch(`/admin/metodos-pago/${id}`, { method: 'PATCH', body: datos })
  return deApi(respuesta)
}

export async function eliminarMetodoPago(id) {
  await apiFetch(`/admin/metodos-pago/${id}`, { method: 'DELETE' })
}
