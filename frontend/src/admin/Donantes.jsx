import { useEffect, useState } from 'react'
import TablaVacia from './TablaVacia.jsx'
import Modal from './Modal.jsx'
import Formulario from './Formulario.jsx'
import { obtenerDonantes, crearDonante, actualizarDonante } from './services/donantesService.js'
import { Link } from 'react-router-dom'

const campos = [
  { nombre: 'nombre', etiqueta: 'Nombre', requerido: true },
  { nombre: 'tipo_persona', etiqueta: 'Tipo', tipo: 'select', opciones: ['Particular', 'Empresa'] },
  { nombre: 'correo', etiqueta: 'Correo', tipo: 'email', requerido: true },
  { nombre: 'telefono', etiqueta: 'Teléfono', tipo: 'tel' },
  { nombre: 'ciudad', etiqueta: 'Ciudad' },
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

 const [editando, setEditando] = useState(null) // Estado para almacenar el donante que se esta editando

function cerrarForm() {
  setMostrarForm(false)
  setEditando(null)
}

async function guardar(datos) {
  if (editando) {
    await actualizarDonante(editando.id, datos)
    setDonantes(await obtenerDonantes())
  } else {
    const nuevo = await crearDonante(datos)
    setDonantes((anteriores) => [nuevo, ...anteriores])
  }
  cerrarForm()
}

function abrirEditar(d) {
  setEditando(d)
  setMostrarForm(true)
}

  const filas = donantes.map((d) => ({
    id: d.id,
    celdas: [
      d.nombre,
      d.tipo,
      d.correo,
      d.telefono || '—',
      d.ciudad || '—',
      //'—', // Acciones: lo haremos más adelante
    <button key="editar" type="button" className="boton-secundario" onClick={() => abrirEditar(d)}>
      Editar
    </button>,
    <span key="acc" className="acciones">
  <Link to={`/admin/donantes/${d.id}`} className="boton-secundario">Ver expediente</Link>
  <button type="button" className="boton-secundario" onClick={() => abrirEditar(d)}>Editar</button>
</span>,
    ],
  }))
  


  return (
    <>
      <TablaVacia
        titulo="Donantes"
        columnas={['Nombre', 'Tipo', 'Correo', 'Teléfono', 'Ciudad', 'Acciones']}
        mensajeVacio="Aún no hay donantes registrados."
        textoAgregar="Agregar donante"
        permiteDescargar
        filas={filas}
        onAgregar={() => setMostrarForm(true)}
      />

      {mostrarForm && (
        <Modal titulo={editando ? 'Editar donante' : 'Agregar donante'} onCerrar={cerrarForm}>
          <Formulario campos={campos} 
          valoresIniciales={editando ? { ...editando,tipo_persona: editando.tipo_persona } : undefined}
          onGuardar={guardar} onCancelar={cerrarForm} />
        </Modal>
      )}
    </>
  )
}
