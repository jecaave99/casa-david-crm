import { donantesMock } from '../data/donantesMock.js'

let donantes = [...donantesMock]

export async function obtenerDonantes() {
  // HOY: devuelve datos falsos
  // MAÑANA: aquí irá fetch('/api/donantes') y nada más cambia
  return [...donantes]
}

export async function crearDonante(datos) {
  // MAÑANA: fetch('/api/donantes', { method: 'POST', body: JSON.stringify(datos) })
  const nuevo = { ...datos, id: Date.now() }
  donantes = [...donantes, nuevo]
  return nuevo
}
