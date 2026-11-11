import { useEffect, useState } from 'react'
import TablaVacia from './TablaVacia.jsx'
import Modal from './Modal.jsx'
import Formulario from './Formulario.jsx'
import { listarMetodosPago, crearMetodoPago, aApi } from './services/metodosPagoService.js'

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
  const [mostrarForm, setMostrarForm] = useState(false)

  useEffect(() => {
    listarMetodosPago()
      .then(setMetodos)
      .catch((e) => setError(e.message))
  }, [])

  async function guardar(datos) {
    const nuevo = await crearMetodoPago(aApi(datos))
    setMetodos((anteriores) => [...anteriores, nuevo])
    setMostrarForm(false)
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
      '—',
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
        onAgregar={() => setMostrarForm(true)}
      />

      {mostrarForm && (
        <Modal titulo="Agregar método de pago" onCerrar={() => setMostrarForm(false)}>
          <Formulario campos={campos} onGuardar={guardar} onCancelar={() => setMostrarForm(false)} />
        </Modal>
      )}
    </>
  )
}
