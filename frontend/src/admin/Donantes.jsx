import { useEffect, useState } from 'react'
import TablaVacia from './TablaVacia.jsx'
import Modal from './Modal.jsx'
import Formulario from './Formulario.jsx'
import { obtenerDonantes, crearDonante } from './services/donantesService.js'

const campos = [
  { nombre: 'nombre', etiqueta: 'Nombre', requerido: true },
  { nombre: 'tipo_persona', etiqueta: 'Tipo', tipo: 'select', opciones: ['Particular', 'Empresa'] },
  { nombre: 'correo', etiqueta: 'Correo', tipo: 'email', requerido: true },
  { nombre: 'telefono', etiqueta: 'Teléfono', tipo: 'tel' },
  { nombre: 'pais', etiqueta: 'País', tipo: 'select', opciones: ['Honduras', 'El Salvador', 'Guatemala', 'Nicaragua', 'Costa Rica', 'Estados Unidos', 'Otro'] },
]

export default function Donantes() {
  const [donantes, setDonantes] = useState([])
  const [mostrarForm, setMostrarForm] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      const data = await obtenerDonantes()
      setDonantes(data)
    }
    fetchData()
  }, [])

  async function guardar(datos) {
    const nuevo = await crearDonante(datos)
    setDonantes((anteriores) => [...anteriores, nuevo])
    setMostrarForm(false)
  }

  const filas = donantes.map((d) => ({
    id: d.id,
    celdas: [
      d.nombre,
      d.tipo_persona,
      d.correo,
      d.telefono,
      d.pais,
      '—', // Acciones: lo haremos más adelante
    ],
  }))

  return (
    <>
      <TablaVacia
        titulo="Donantes"
        columnas={['Nombre', 'Tipo', 'Correo', 'Teléfono', 'País', 'Acciones']}
        mensajeVacio="Aún no hay donantes registrados."
        textoAgregar="Agregar donante"
        permiteDescargar
        filas={filas}
        onAgregar={() => setMostrarForm(true)}
      />

      {mostrarForm && (
        <Modal titulo="Agregar donante" onCerrar={() => setMostrarForm(false)}>
          <Formulario campos={campos} onGuardar={guardar} onCancelar={() => setMostrarForm(false)} />
        </Modal>
      )}
    </>
  )
}
