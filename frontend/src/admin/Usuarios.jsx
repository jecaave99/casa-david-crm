import { useEffect, useState } from 'react'
import TablaVacia from './TablaVacia.jsx'
import Modal from './Modal.jsx'
import Formulario from './Formulario.jsx'
import Icono from './Icono.jsx'
import { Persona } from './Avatar.jsx'
import { celda } from './utils/celdas.js'
import { useAvisos } from './avisos.js'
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
  const [cargando, setCargando] = useState(true)
  const { avisar, confirmar } = useAvisos()
  // null = cerrado, 'nuevo' = agregar, o el usuario que se está editando
  const [formulario, setFormulario] = useState(null)
  const yo = usuarioActual()

  useEffect(() => {
    listarUsuarios()
      .then(setUsuarios)
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false))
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
    avisar('Usuario guardado.')
  }

  async function eliminar(usuario) {
    const aceptado = await confirmar({
      titulo: 'Eliminar usuario',
      mensaje: `¿Eliminar a "${usuario.name}"? Ya no podrá entrar al panel.`,
      textoConfirmar: 'Eliminar',
      peligro: true,
    })
    if (!aceptado) return
    try {
      await eliminarUsuario(usuario.id)
      setUsuarios((anteriores) => anteriores.filter((u) => u.id !== usuario.id))
      avisar('Usuario eliminado.')
    } catch (e) {
      // no deja borrar al último admin ni a uno mismo
      avisar(e.message, 'error')
    }
  }

  const filas = usuarios.map((u) => {
    const esYo = yo?.id === u.id
    return {
      id: u.id,
      celdas: [
        celda(
          `${u.name} ${u.email}`,
          <Persona nombre={u.name} detalle={u.email}>
            {esYo && <span className="insignia sin-punto" style={{ marginLeft: 8 }}>Tú</span>}
          </Persona>
        ),
        celda(u.rolTexto, <span className={`insignia sin-punto ${u.rol === 'admin' ? 'info' : 'exito'}`}>{u.rolTexto}</span>),
        formatoFecha(u.created_at),
        <div className="acciones-fila">
          <button type="button" className="boton-icono" title="Editar" aria-label={`Editar a ${u.name}`} onClick={() => setFormulario(u)}>
            <Icono nombre="editar" />
          </button>
          {!esYo && (
            <button type="button" className="boton-icono peligro" title="Eliminar" aria-label={`Eliminar a ${u.name}`} onClick={() => eliminar(u)}>
              <Icono nombre="eliminar" />
            </button>
          )}
        </div>,
      ],
    }
  })

  return (
    <>
      {error && (
        <p className="alerta error" role="alert">
          <Icono nombre="alerta" />
          {error}
        </p>
      )}
      <TablaVacia
        titulo="Usuarios"
        descripcion="Personas que pueden entrar al panel. Marketing no ve métodos de pago, usuarios ni datos de la fundación."
        columnas={['Usuario', 'Rol', 'Fecha de alta', 'Acciones']}
        iconoVacio="usuarios"
        cargando={cargando}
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
