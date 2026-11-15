import { apiFetch } from './apiClient.js'

const CAMPOS = [
  'nombre_legal',
  'rtn',
  'domicilio',
  'telefono',
  'correo',
  'firmante_nombre',
  'firmante_cargo',
  'numero_autorizacion_sar',
]

// La API manda null en los campos vacíos; el formulario necesita ''
function aFormulario(fundacion) {
  return Object.fromEntries(CAMPOS.map((c) => [c, fundacion[c] ?? '']))
}

// y al guardar, lo vacío vuelve a ser null
function aApi(datos) {
  return Object.fromEntries(CAMPOS.map((c) => [c, String(datos[c] ?? '').trim() || null]))
}

export async function obtenerFundacion() {
  const respuesta = await apiFetch('/admin/fundacion')
  return aFormulario(respuesta)
}

export async function guardarFundacion(datos) {
  const respuesta = await apiFetch('/admin/fundacion', { method: 'PUT', body: aApi(datos) })
  return aFormulario(respuesta.fundacion)
}
