import { useState } from 'react'
import TablaVacia from './TablaVacia.jsx'
import Modal from './Modal.jsx'
import Formulario from './Formulario.jsx'

const campos = [
  { nombre: 'nombre', etiqueta: 'Nombre', requerido: true },
  { nombre: 'fuente', etiqueta: 'Fuente (utm_source)', requerido: true },
  { nombre: 'medio', etiqueta: 'Medio (utm_medium)', requerido: true },
  { nombre: 'campana', etiqueta: 'Campaña (utm_campaign)', requerido: true },
  { nombre: 'activa', etiqueta: 'Campaña activa', tipo: 'checkbox' },
]

export default function Campanas() {
  // HOY: solo se guardan en memoria; MAÑANA: irán a la API
  const [campanas, setCampanas] = useState([])
  const [mostrarForm, setMostrarForm] = useState(false)

  function guardar(datos) {
    setCampanas((anteriores) => [...anteriores, { ...datos, id: Date.now() }])
    setMostrarForm(false)
  }

  const filas = campanas.map((c) => ({
    id: c.id,
    celdas: [c.nombre, c.fuente, c.medio, c.campana, c.activa ? 'Sí' : 'No', '—'],
  }))

  return (
    <>
      <TablaVacia
        titulo="Campañas"
        columnas={['Nombre', 'Fuente', 'Medio', 'Campaña', 'Activa', 'Acciones']}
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
