import { useState } from 'react'
import TablaVacia from './TablaVacia.jsx'
import Modal from './Modal.jsx'
import Formulario from './Formulario.jsx'

const campos = [
  { nombre: 'nombre', etiqueta: 'Nombre', requerido: true },
  { nombre: 'correo', etiqueta: 'Correo', tipo: 'email', requerido: true },
  { nombre: 'rol', etiqueta: 'Rol', tipo: 'select', opciones: ['Administrador', 'Colaborador'] },
  { nombre: 'contrasena', etiqueta: 'Contraseña', tipo: 'password', requerido: true },
]

export default function Usuarios() {
  // HOY: solo se guardan en memoria; MAÑANA: irán a la API
  const [usuarios, setUsuarios] = useState([])
  const [mostrarForm, setMostrarForm] = useState(false)

  function guardar(datos) {
    setUsuarios((anteriores) => [...anteriores, { ...datos, id: Date.now() }])
    setMostrarForm(false)
  }

  const filas = usuarios.map((u) => ({
    id: u.id,
    celdas: [u.nombre, u.correo, u.rol, '—'],
  }))

  return (
    <>
      <TablaVacia
        titulo="Usuarios"
        columnas={['Nombre', 'Correo', 'Rol', 'Acciones']}
        mensajeVacio="Aún no hay usuarios registrados."
        textoAgregar="Agregar usuario"
        filas={filas}
        onAgregar={() => setMostrarForm(true)}
      />

      {mostrarForm && (
        <Modal titulo="Agregar usuario" onCerrar={() => setMostrarForm(false)}>
          <Formulario campos={campos} onGuardar={guardar} onCancelar={() => setMostrarForm(false)} />
        </Modal>
      )}
    </>
  )
}
