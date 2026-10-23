import { donantesMock } from '../data/donantesMock.js'

export async function obtenerDonantes() {
  // HOY: devuelve datos falsos
  // MAÑANA: aquí irá fetch('/api/donantes') y nada más cambia
  return donantesMock
}