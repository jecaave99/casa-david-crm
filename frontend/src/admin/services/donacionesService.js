import { donacionesMock } from '../data/donacionesMock.js'

let donaciones = [...donacionesMock]

export async function obtenerDonaciones() {
  return [...donaciones]
}

export async function crearDonacion(datos) {
  // MAÑANA: fetch('/api/donaciones', { method: 'POST', body: JSON.stringify(datos) })
  const nueva = { ...datos, id: Date.now() }
  donaciones = [...donaciones, nueva]
  return nueva
}

export const cambiarEstadoDonacion = async (id, estado) => {
    // estado debe ser "confirmada" o "rechazada"
    const response = await apiClient.put(`/donaciones/${id}/estado`, { estado });
    return response.data;
    };

//import { donacionesMock } from '../data/donacionesMock.js'

//export async function obtenerDonaciones() {
  // HOY: devuelve datos falsos
  // MAÑANA: aquí irá fetch('/api/donaciones') y nada más cambia
  //return donacionesMock
//}