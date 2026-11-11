import { useEffect, useState } from 'react'
import TablaVacia from './TablaVacia.jsx'
import { listarMetodosPago } from './services/metodosPagoService.js'

export default function MetodosPago() {
  const [metodos, setMetodos] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    listarMetodosPago()
      .then(setMetodos)
      .catch((e) => setError(e.message))
  }, [])

  const filas = metodos.map((m) => ({
    id: m.id,
    celdas: [
      m.nombre,
      m.tipoTexto,
      m.moneda,
      m.detalle,
      m.activo ? 'Activo' : 'Inactivo',
      m.donaciones,
      '—',
    ],
  }))

  return (
    <>
      {error && <p className="error">{error}</p>}
      <TablaVacia
        titulo="Métodos de pago"
        columnas={['Nombre', 'Tipo', 'Moneda', 'Cuenta / Link', 'Estado', 'Donaciones', 'Acciones']}
        mensajeVacio="Aún no hay métodos de pago registrados."
        filas={filas}
      />
    </>
  )
}
