import { useEffect, useState } from 'react'
import TablaVacia from './TablaVacia.jsx'
import { obtenerDonantes } from './services/donantesService.js'

export default function Donantes() {
  const [donantes, setDonantes] = useState([])

  useEffect(() => {
    const fetchData = async () => {
      const data = await obtenerDonantes()
      setDonantes(data)
    }
    fetchData()
  }, [])

  const filas = donantes.map((d) => ({
    id: d.id,
    celdas: [
      d.Nombre,
      d.Tipo,
      d.Correo,
      d.Teléfono,
      d.País,
      '—', // Acciones: lo haremos más adelante
    ],
  }))

  return (
    <TablaVacia
      titulo="Donantes"
      columnas={['Nombre', 'Tipo', 'Correo', 'Teléfono', 'País', 'Acciones']}
      mensajeVacio="Aún no hay donantes registrados."
      textoAgregar="Agregar donante"
      permiteDescargar
      filas={filas}
    />
  )
}
