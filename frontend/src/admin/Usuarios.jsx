import { useEffect, useState } from 'react'
import TablaVacia from './TablaVacia.jsx'
import Modal from './Modal.jsx'
import Formulario from './Formulario.jsx'
import {
  listarUsuarios,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario,
  aApi,
  aFormulario,
  opcionesRol,
} from './services/usuariosService.js'
import { usuarioActual } from './services/authService.js'

// Mismos nombres que en la API para que se vean sus errores
const camposNuevo = [
  { nombre: 'name', etiqueta: 'Nombre', requerido: true },
  { nombre: 'email', etiqueta: 'Correo', tipo: 'email', requerido: true },
  { nombre: 'rol', etiqueta: 'Rol', tipo: 'select', opciones: opcionesRol },
  { nombre: 'password', etiqueta: 'Contraseña (mínimo 8 caracteres)', tipo: 'password', requerido: true },
]

const camposEditar = camposNuevo.map((c) =>
  c.nombre === 'password' ? { ...c, etiqueta: 'Nueva contraseña (dejar vacío para no cambiarla)', requerido: false } : c
)

function formatoFecha(fecha) {
  return fecha ? new Date(fecha).toLocaleDateString('es-HN') : '—'
}

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([])
  const [error, setError] = useState('')
  // null = cerrado, 'nuevo' = agregar, o el usuario que se está editando
  const [formulario, setFormulario] = useState(null)
  const yo = usuarioActual()

  useEffect(() => {
    listarUsuarios()
      .then(setUsuarios)
      .catch((e) => setError(e.message))
  }, [])

  async function guardar(datos) {
    if (formulario === 'nuevo') {
      const nuevo = await crearUsuario(aApi(datos))
      setUsuarios((anteriores) => [...anteriores, nuevo])
    } else {
      const editado = await actualizarUsuario(formulario.id, aApi(datos))
      setUsuarios((anteriores) => anteriores.map((u) => (u.id === editado.id ? editado : u)))
    }
    setFormulario(null)
  }

  async function eliminar(usuario) {
    if (!window.confirm(`¿Eliminar a "${usuario.name}"? Ya no podrá entrar al panel.`)) return
    try {
      await eliminarUsuario(usuario.id)
      setUsuarios((anteriores) => anteriores.filter((u) => u.id !== usuario.id))
    } catch (e) {
      // no deja borrar al último admin ni a uno mismo
      alert(e.message)
    }
  }

  const filas = usuarios.map((u) => {
    const esYo = yo?.id === u.id
    return {
      id: u.id,
      celdas: [
        esYo ? `${u.name} (tú)` : u.name,
        u.email,
        u.rolTexto,
        formatoFecha(u.created_at),
        <div className="acciones-fila">
          <button type="button" className="boton-icono" title="Editar" aria-label="Editar" onClick={() => setFormulario(u)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
            </svg>
          </button>
          {!esYo && (
            <button type="button" className="boton-icono peligro" title="Eliminar" aria-label="Eliminar" onClick={() => eliminar(u)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 6h18" />
                <path d="M8 6V4h8v2" />
                <path d="M19 6l-1 14H6L5 6" />
              </svg>
            </button>
          )}
        </div>,
      ],
    }
  })

  return (
    <>
      {error && <p className="error">{error}</p>}
      <TablaVacia
        titulo="Usuarios"
        columnas={['Nombre', 'Correo', 'Rol', 'Fecha de alta', 'Acciones']}
        mensajeVacio="Aún no hay usuarios registrados."
        textoAgregar="Agregar usuario"
        filas={filas}
        onAgregar={() => setFormulario('nuevo')}
      />

      {formulario && (
        <Modal
          titulo={formulario === 'nuevo' ? 'Agregar usuario' : 'Editar usuario'}
          onCerrar={() => setFormulario(null)}
        >
          <Formulario
            campos={formulario === 'nuevo' ? camposNuevo : camposEditar}
            valoresIniciales={formulario === 'nuevo' ? {} : aFormulario(formulario)}
            onGuardar={guardar}
            onCancelar={() => setFormulario(null)}
          />
        </Modal>
      )}
    </>
  )
}
