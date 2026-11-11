import { useEffect, useState } from 'react'
import TablaVacia from './TablaVacia.jsx'
import Modal from './Modal.jsx'
import Formulario from './Formulario.jsx'
import {
  listarMetodosPago,
  crearMetodoPago,
  actualizarMetodoPago,
  eliminarMetodoPago,
  aApi,
  aFormulario,
} from './services/metodosPagoService.js'

const campos = [
  { nombre: 'nombre', etiqueta: 'Nombre', requerido: true },
  { nombre: 'tipo', etiqueta: 'Tipo', tipo: 'select', opciones: ['Transferencia', 'Link de pago'] },
  { nombre: 'moneda', etiqueta: 'Moneda', tipo: 'select', opciones: ['HNL', 'USD'] },
  { nombre: 'banco', etiqueta: 'Banco (transferencia)' },
  { nombre: 'numero_cuenta', etiqueta: 'Número de cuenta (transferencia)' },
  { nombre: 'tipo_cuenta', etiqueta: 'Tipo de cuenta (transferencia)', tipo: 'select', opciones: ['Ahorro', 'Cheques'] },
  { nombre: 'titular', etiqueta: 'Titular (transferencia)' },
  { nombre: 'url_pago', etiqueta: 'Link de pago', tipo: 'url' },
  { nombre: 'instrucciones', etiqueta: 'Instrucciones' },
  { nombre: 'activo', etiqueta: 'Activo', tipo: 'checkbox' },
]

export default function MetodosPago() {
  const [metodos, setMetodos] = useState([])
  const [error, setError] = useState('')
  // null = cerrado, 'nuevo' = agregar, o el método que se está editando
  const [formulario, setFormulario] = useState(null)

  useEffect(() => {
    listarMetodosPago()
      .then(setMetodos)
      .catch((e) => setError(e.message))
  }, [])

  async function guardar(datos) {
    if (formulario === 'nuevo') {
      const nuevo = await crearMetodoPago(aApi(datos))
      setMetodos((anteriores) => [...anteriores, nuevo])
    } else {
      const editado = await actualizarMetodoPago(formulario.id, aApi(datos))
      // la API no devuelve el conteo de donaciones al editar, se deja el que ya tenía
      setMetodos((anteriores) =>
        anteriores.map((m) => (m.id === editado.id ? { ...editado, donaciones: m.donaciones } : m))
      )
    }
    setFormulario(null)
  }

  async function cambiarActivo(metodo) {
    try {
      const editado = await actualizarMetodoPago(metodo.id, { activo: !metodo.activo })
      setMetodos((anteriores) =>
        anteriores.map((m) => (m.id === editado.id ? { ...editado, donaciones: m.donaciones } : m))
      )
    } catch (e) {
      alert(e.message)
    }
  }

  async function eliminar(metodo) {
    if (!window.confirm(`¿Eliminar "${metodo.nombre}"?`)) return
    try {
      await eliminarMetodoPago(metodo.id)
      setMetodos((anteriores) => anteriores.filter((m) => m.id !== metodo.id))
    } catch (e) {
      // si ya tiene donaciones la API no deja borrarlo (409)
      alert(e.message)
    }
  }

  const filas = metodos.map((m) => ({
    id: m.id,
    celdas: [
      m.nombre,
      m.tipoTexto,
      m.moneda,
      m.detalle,
      <label className="switch">
        <input type="checkbox" checked={m.activo} onChange={() => cambiarActivo(m)} />
        <span className="pista" />
        {m.activo ? 'Activo' : 'Inactivo'}
      </label>,
      m.donaciones,
      <div className="acciones-fila">
        <button type="button" className="boton-icono" title="Editar" aria-label="Editar" onClick={() => setFormulario(m)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
          </svg>
        </button>
        <button type="button" className="boton-icono peligro" title="Eliminar" aria-label="Eliminar" onClick={() => eliminar(m)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 6h18" />
            <path d="M8 6V4h8v2" />
            <path d="M19 6l-1 14H6L5 6" />
          </svg>
        </button>
      </div>,
    ],
  }))

  return (
    <>
      {error && <p className="error">{error}</p>}
      <TablaVacia
        titulo="Métodos de pago"
        columnas={['Nombre', 'Tipo', 'Moneda', 'Cuenta / Link', 'Estado', 'Donaciones', 'Acciones']}
        mensajeVacio="Aún no hay métodos de pago registrados."
        textoAgregar="Agregar método"
        filas={filas}
        onAgregar={() => setFormulario('nuevo')}
      />

      {formulario && (
        <Modal
          titulo={formulario === 'nuevo' ? 'Agregar método de pago' : 'Editar método de pago'}
          onCerrar={() => setFormulario(null)}
        >
          <Formulario
            campos={campos}
            valoresIniciales={formulario === 'nuevo' ? {} : aFormulario(formulario)}
            onGuardar={guardar}
            onCancelar={() => setFormulario(null)}
          />
        </Modal>
      )}
    </>
  )
}
