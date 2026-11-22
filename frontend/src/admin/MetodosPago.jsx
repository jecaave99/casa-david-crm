import { useEffect, useState } from 'react'
import TablaVacia from './TablaVacia.jsx'
import Modal from './Modal.jsx'
import Formulario from './Formulario.jsx'
import Icono from './Icono.jsx'
import { celda } from './utils/celdas.js'
import { useAvisos } from './avisos.js'
import {
  listarMetodosPago,
  crearMetodoPago,
  actualizarMetodoPago,
  eliminarMetodoPago,
  aApi,
  aFormulario,
} from './services/metodosPagoService.js'

const campos = [
  { nombre: 'nombre', etiqueta: 'Nombre', requerido: true, seccion: 'Datos generales', ancho: 'completo' },
  { nombre: 'tipo', etiqueta: 'Tipo', tipo: 'select', opciones: ['Transferencia', 'Link de pago'], seccion: 'Datos generales' },
  { nombre: 'moneda', etiqueta: 'Moneda', tipo: 'select', opciones: ['HNL', 'USD'], seccion: 'Datos generales' },
  { nombre: 'banco', etiqueta: 'Banco', seccion: 'Si es transferencia' },
  { nombre: 'numero_cuenta', etiqueta: 'Número de cuenta', seccion: 'Si es transferencia' },
  { nombre: 'tipo_cuenta', etiqueta: 'Tipo de cuenta', tipo: 'select', opciones: ['Ahorro', 'Cheques'], seccion: 'Si es transferencia' },
  { nombre: 'titular', etiqueta: 'Titular', seccion: 'Si es transferencia' },
  { nombre: 'url_pago', etiqueta: 'Link de pago', tipo: 'url', seccion: 'Si es link de pago', ancho: 'completo' },
  { nombre: 'instrucciones', etiqueta: 'Instrucciones', seccion: 'Para el donante', ancho: 'completo' },
  { nombre: 'activo', etiqueta: 'Activo', tipo: 'checkbox', seccion: 'Para el donante' },
]

export default function MetodosPago() {
  const [metodos, setMetodos] = useState([])
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)
  const { avisar, confirmar } = useAvisos()
  // null = cerrado, 'nuevo' = agregar, o el método que se está editando
  const [formulario, setFormulario] = useState(null)

  useEffect(() => {
    listarMetodosPago()
      .then(setMetodos)
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false))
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
    avisar('Método de pago guardado.')
  }

  async function cambiarActivo(metodo) {
    try {
      const editado = await actualizarMetodoPago(metodo.id, { activo: !metodo.activo })
      setMetodos((anteriores) =>
        anteriores.map((m) => (m.id === editado.id ? { ...editado, donaciones: m.donaciones } : m))
      )
    } catch (e) {
      avisar(e.message, 'error')
    }
  }

  async function eliminar(metodo) {
    const aceptado = await confirmar({
      titulo: 'Eliminar método de pago',
      mensaje: `¿Eliminar "${metodo.nombre}"? Dejará de aparecer en la página de donaciones.`,
      textoConfirmar: 'Eliminar',
      peligro: true,
    })
    if (!aceptado) return
    try {
      await eliminarMetodoPago(metodo.id)
      setMetodos((anteriores) => anteriores.filter((m) => m.id !== metodo.id))
      avisar('Método de pago eliminado.')
    } catch (e) {
      // si ya tiene donaciones la API no deja borrarlo (409)
      avisar(e.message, 'error')
    }
  }

  const filas = metodos.map((m) => ({
    id: m.id,
    celdas: [
      celda(
        m.nombre,
        <span className="con-icono">
          <Icono nombre={m.tipo === 'transferencia' ? 'fundacion' : 'enlace'} tamano={18} />
          {m.nombre}
        </span>
      ),
      m.tipoTexto,
      m.moneda,
      m.detalle,
      celda(
        m.activo ? 'Activo' : 'Inactivo',
        <label className="switch">
          <input type="checkbox" checked={m.activo} onChange={() => cambiarActivo(m)} />
          <span className="pista" />
          {m.activo ? 'Activo' : 'Inactivo'}
        </label>
      ),
      m.donaciones,
      <div className="acciones-fila">
        <button type="button" className="boton-icono" title="Editar" aria-label={`Editar ${m.nombre}`} onClick={() => setFormulario(m)}>
          <Icono nombre="editar" />
        </button>
        <button type="button" className="boton-icono peligro" title="Eliminar" aria-label={`Eliminar ${m.nombre}`} onClick={() => eliminar(m)}>
          <Icono nombre="eliminar" />
        </button>
      </div>,
    ],
  }))

  return (
    <>
      {error && (
        <p className="alerta error" role="alert">
          <Icono nombre="alerta" />
          {error}
        </p>
      )}
      <TablaVacia
        titulo="Métodos de pago"
        descripcion="Cuentas bancarias y links de pago que ve el donante al donar."
        columnasNumericas={[5]}
        iconoVacio="tarjeta"
        cargando={cargando}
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
