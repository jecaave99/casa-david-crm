import { useState, useEffect } from 'react'
import TablaVacia from './TablaVacia.jsx'
import Modal from './Modal.jsx'
import Formulario from './Formulario.jsx'
import { obtenerCampanas, crearCampana } from './services/campanasService.js'
import { formatoLempiras } from './utils/formato.js'

const campos = [
  { nombre: 'nombre', etiqueta: 'Nombre', requerido: true },
  { nombre: 'utm_source', etiqueta: 'Fuente (utm_source)', requerido: true },
  { nombre: 'utm_medium', etiqueta: 'Medio (utm_medium)', requerido: true },
  { nombre: 'utm_campaign', etiqueta: 'Código de Campaña (utm_campaign)', requerido: true },
 // { nombre: 'activa', etiqueta: 'Campaña activa', tipo: 'checkbox' },
]

export default function Campanas() {
  // HOY: solo se guardan en memoria; MAÑANA: irán a la API
  const [campanas, setCampanas] = useState([])
  const [mostrarForm, setMostrarForm] = useState(false)

  useEffect(() => {
    obtenerCampanas().then(setCampanas)
  }, [])

  async function guardar(datos) {
    const nueva = await crearCampana(datos)
    setCampanas((anteriores) => [...anteriores, nueva])
    setMostrarForm(false)
  }

  const filas = campanas.map((c) => ({
    id: c.id,
    celdas: [c.nombre, c.fuente, c.medio, c.donaciones, formatoLempiras(c.total), c.confirmadas,],
  }))

  const [error, setError] = useState('')

useEffect(() => {
  obtenerCampanas()
    .then(setCampanas)
    .catch(() => setError('No se pudieron cargar las campañas.'))
}, [])

  return (
    <>
      <TablaVacia
        titulo="Campañas"
        columnas={['Nombre', 'Fuente', 'Medio', 'Donaciones', 'Total', 'Confirmadas']}
        mensajeVacio="Aún no hay campañas creadas."
        textoAgregar="Agregar campaña"
        permiteDescargar
        filas={filas}
        onAgregar={() => setMostrarForm(true)}
      />

      {mostrarForm && (
        <Modal titulo="Agregar campaña" onCerrar={() => setMostrarForm(false)}>
          <Formulario campos={campos} onGuardar={guardar} onCancelar={() => setMostrarForm(false)} />
        </Modal>
      )}
    </>
  )
}
