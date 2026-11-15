import { apiFetch } from './apiClient.js'

const ROLES = {
  admin: 'Administrador',
  marketing: 'Marketing',
}

export const opcionesRol = Object.values(ROLES)

function deApi(u) {
  return { ...u, rolTexto: ROLES[u.rol] ?? u.rol }
}

// Al editar, si la contraseña viene vacía no se manda para no cambiarla
export function aApi(datos) {
  const rol = Object.keys(ROLES).find((clave) => ROLES[clave] === datos.rol) ?? 'marketing'
  const cuerpo = { name: datos.name, email: datos.email, rol }
  if (datos.password) cuerpo.password = datos.password
  return cuerpo
}

export function aFormulario(u) {
  return { name: u.name, email: u.email, rol: ROLES[u.rol] ?? opcionesRol[0], password: '' }
}

export async function listarUsuarios() {
  const respuesta = await apiFetch('/admin/usuarios?por_pagina=100')
  return (respuesta.data ?? respuesta).map(deApi)
}

export async function crearUsuario(datos) {
  const respuesta = await apiFetch('/admin/usuarios', { method: 'POST', body: datos })
  return deApi(respuesta)
}

export async function actualizarUsuario(id, datos) {
  const respuesta = await apiFetch(`/admin/usuarios/${id}`, { method: 'PATCH', body: datos })
  return deApi(respuesta)
}

export async function eliminarUsuario(id) {
  await apiFetch(`/admin/usuarios/${id}`, { method: 'DELETE' })
}
