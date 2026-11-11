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
      m.activo ? 'Activo' : 'Inactivo',
      m.donaciones,
      <div className="acciones">
        <button type="button" className="boton-secundario" onClick={() => setFormulario(m)}>
          Editar
        </button>
        <button type="button" className="boton-secundario" onClick={() => cambiarActivo(m)}>
          {m.activo ? 'Desactivar' : 'Activar'}
        </button>
        <button type="button" className="boton-secundario" onClick={() => eliminar(m)}>
          Eliminar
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
