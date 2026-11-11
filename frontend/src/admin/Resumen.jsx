import { useEffect, useState } from 'react'
import { obtenerDonaciones } from './services/donacionesService.js'

// Agrupa la lista por una clave; suma montos o cuenta donaciones
function agrupar(lista, clave, contar = false) {
  const grupos = {}
  lista.forEach((d) => {
    const k = clave(d)
    grupos[k] = (grupos[k] || 0) + (contar ? 1 : d.monto)
  })
  return Object.entries(grupos)
}

function Barras({ titulo, datos, dinero = true }) {
  const maximo = Math.max(...datos.map(([, v]) => v), 1)
  return (
    <div className="recuadro grafica">
      <h2>{titulo}</h2>
      {datos.length === 0 && <p>Sin datos todavía.</p>}
      {datos.map(([nombre, valor]) => (
        <div key={nombre} className="barra-fila">
          <span className="barra-nombre">{nombre}</span>
          <div className="barra-pista">
            <div
              className="barra-relleno"
              style={{ width: `${(valor / maximo) * 100}%` }}
            />
          </div>
          <span className="barra-valor">
            {dinero ? `L ${valor.toLocaleString()}` : valor}
          </span>
        </div>
      ))}
    </div>
  )
}

export default function Resumen() {
  const [donaciones, setDonaciones] = useState([])

  useEffect(() => {
    obtenerDonaciones().then(setDonaciones)
  }, [])

  const mesActual = new Date().toISOString().slice(0, 7)
  const confirmadas = donaciones.filter((d) => d.estado === 'Confirmada')

  const totalDonado = confirmadas.reduce((suma, d) => suma + d.monto, 0)
  const donantes = new Set(confirmadas.map((d) => d.donanteId)).size
  const delMes = confirmadas.filter((d) => d.fecha.startsWith(mesActual)).length
  const pendientes = donaciones.filter((d) => d.estado === 'Pendiente').length

  const tarjetas = [
    ['Total donado', `L ${totalDonado.toLocaleString()}`],
    ['Donantes', donantes],
    ['Donaciones del mes', delMes],
    ['Pendientes por confirmar', pendientes],
  ]

  const porMetodo = agrupar(confirmadas, (d) => d.metodo)
  const porMes = agrupar(confirmadas, (d) => d.fecha.slice(0, 7)).sort()
  const porOrigen = agrupar(confirmadas, (d) => d.origen)
  const porEstado = agrupar(donaciones, (d) => d.estado, true)

  return (
    <section>
      <h1>Resumen</h1>
      <div className="tarjetas">
        {tarjetas.map(([texto, valor]) => (
          <div key={texto} className="tarjeta">
            <span>{texto}</span>
            <strong>{valor}</strong>
          </div>
        ))}
      </div>
      <div className="graficas">
        <Barras titulo="Donado por método de pago" datos={porMetodo} />
        <Barras titulo="Donado por mes" datos={porMes} />
        <Barras titulo="Donado por origen (campaña)" datos={porOrigen} />
        <Barras titulo="Donaciones por estado" datos={porEstado} dinero={false} />
      </div>
    </section>
  )
}