import { useEffect, useState } from 'react'
import TablaVacia from './TablaVacia.jsx'
import Modal from './Modal.jsx'
import Formulario from './Formulario.jsx'
import { listarUsuarios, crearUsuario, aApi, opcionesRol } from './services/usuariosService.js'

// Mismos nombres que en la API para que se vean sus errores
const camposNuevo = [
  { nombre: 'name', etiqueta: 'Nombre', requerido: true },
  { nombre: 'email', etiqueta: 'Correo', tipo: 'email', requerido: true },
  { nombre: 'rol', etiqueta: 'Rol', tipo: 'select', opciones: opcionesRol },
  { nombre: 'password', etiqueta: 'Contraseña (mínimo 8 caracteres)', tipo: 'password', requerido: true },
]

function formatoFecha(fecha) {
  return fecha ? new Date(fecha).toLocaleDateString('es-HN') : '—'
}

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([])
  const [error, setError] = useState('')
  const [mostrarForm, setMostrarForm] = useState(false)

  useEffect(() => {
    listarUsuarios()
      .then(setUsuarios)
      .catch((e) => setError(e.message))
  }, [])

  async function guardar(datos) {
    const nuevo = await crearUsuario(aApi(datos))
    setUsuarios((anteriores) => [...anteriores, nuevo])
    setMostrarForm(false)
  }

  const filas = usuarios.map((u) => ({
    id: u.id,
    celdas: [u.name, u.email, u.rolTexto, formatoFecha(u.created_at), '—'],
  }))

  return (
    <>
      {error && <p className="error">{error}</p>}
      <TablaVacia
        titulo="Usuarios"
        columnas={['Nombre', 'Correo', 'Rol', 'Fecha de alta', 'Acciones']}
        mensajeVacio="Aún no hay usuarios registrados."
        textoAgregar="Agregar usuario"
        filas={filas}
        onAgregar={() => setMostrarForm(true)}
      />

      {mostrarForm && (
        <Modal titulo="Agregar usuario" onCerrar={() => setMostrarForm(false)}>
          <Formulario campos={camposNuevo} onGuardar={guardar} onCancelar={() => setMostrarForm(false)} />
        </Modal>
      )}
    </>
  )
}
