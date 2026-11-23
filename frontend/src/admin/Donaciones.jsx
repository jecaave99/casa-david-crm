import { useEffect, useState } from 'react'
import TablaVacia from './TablaVacia.jsx'
import Modal from './Modal.jsx'
import FormularioDonacion from './FormularioDonacion.jsx'
import VisorComprobante from './VisorComprobante.jsx'
import EtiquetaEstado from './EtiquetaEstado.jsx'
import Icono from './Icono.jsx'
import { Persona } from './Avatar.jsx'
import { celda } from './utils/celdas.js'
import { useAvisos } from './avisos.js'
import {
  obtenerDonaciones,
  crearDonacion,
  actualizarDonacion,
  cambiarEstadoDonacion,
  obtenerMetodosPago,
} from './services/donacionesService.js'
import { obtenerDonantes } from './services/donantesService.js'
import { descargarExcel } from './services/exportService.js'
import { formatoLempiras } from './utils/formato.js'

const PESTANAS = [
  { valor: 'Todos', texto: 'Todas' },
  { valor: 'Pendiente', texto: 'Pendientes' },
  { valor: 'Confirmada', texto: 'Confirmadas' },
  { valor: 'Rechazada', texto: 'Rechazadas' },
]

export default function Donaciones() {
  const [donaciones, setDonaciones] = useState([])
  const [donantes, setDonantes] = useState([])
  const [metodos, setMetodos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [estado, setEstado] = useState('Todos')
  const [campana, setCampana] = useState('Todas')
  const [mostrarForm, setMostrarForm] = useState(false)
  const [editando, setEditando] = useState(null)
  const [verComprobante, setVerComprobante] = useState(null)
  const [detalleId, setDetalleId] = useState(null)
  const { avisar, confirmar } = useAvisos()

  useEffect(() => {
    const cargar = async () => {
      try {
        const [dataDonaciones, dataDonantes, dataMetodos] = await Promise.all([
          obtenerDonaciones(),
          obtenerDonantes(),
          obtenerMetodosPago(),
        ])
        setDonaciones(dataDonaciones)
        setDonantes(dataDonantes)
        setMetodos(dataMetodos)
      } catch (e) {
        setError(e.message || 'No se pudieron cargar las donaciones.')
      } finally {
        setCargando(false)
      }
    }
    cargar()
  }, [])

  function cerrarForm() {
    setMostrarForm(false)
    setEditando(null)
  }

  function abrirEditar(donacion) {
    setDetalleId(null)
    setEditando(donacion)
    setMostrarForm(true)
  }

  // Si falla, el error sube al formulario, que lo muestra
  async function guardar(datos) {
    if (editando) {
      const actualizada = await actualizarDonacion(editando.id, datos)
      setDonaciones((anteriores) =>
        anteriores.map((d) => (d.id === actualizada.id ? actualizada : d))
      )
      avisar('Donación actualizada.')
    } else {
      const nueva = await crearDonacion(datos)
      setDonaciones((anteriores) => [nueva, ...anteriores])
      avisar('Donación registrada.')
    }
    cerrarForm()
  }

  async function cambiarEstado(donacion, nuevoEstado) {
    const confirmando = nuevoEstado === 'confirmada'
    const aceptado = await confirmar({
      titulo: confirmando ? 'Confirmar donación' : 'Rechazar donación',
      mensaje: `¿Seguro que quieres ${confirmando ? 'confirmar' : 'rechazar'} la donación de ${donacion.donante} por ${formatoLempiras(donacion.monto)}?`,
      textoConfirmar: confirmando ? 'Confirmar donación' : 'Rechazar donación',
      peligro: !confirmando,
    })
    if (!aceptado) return

    try {
      await cambiarEstadoDonacion(donacion.id, nuevoEstado)
      setDonaciones((anteriores) =>
        anteriores.map((d) =>
          d.id === donacion.id
            ? { ...d, estado: confirmando ? 'Confirmada' : 'Rechazada' }
            : d
        )
      )
      avisar(confirmando ? 'Donación confirmada.' : 'Donación rechazada.')
    } catch (err) {
      avisar(err.message || 'No se pudo actualizar la donación.', 'error')
    }
  }

  const campanas = [...new Set(donaciones.map((d) => d.campana).filter(Boolean))]
  const deLaCampana = donaciones.filter((d) => campana === 'Todas' || d.campana === campana)
  const donacionesFiltradas = deLaCampana.filter((d) => estado === 'Todos' || d.estado === estado)
  const detalle = donaciones.find((d) => d.id === detalleId)

  // Botones de una donación según su estado
  function acciones(d) {
    return (
      <>
        {d.estado === 'Pendiente' && (
          <>
            <button type="button" className="boton chico" onClick={() => cambiarEstado(d, 'confirmada')}>
              Confirmar
            </button>
            <button type="button" className="boton-secundario chico" onClick={() => cambiarEstado(d, 'rechazada')}>
              Rechazar
            </button>
          </>
        )}
        {d.estado !== 'Confirmada' && (
          <button
            type="button"
            className="boton-icono"
            title="Editar"
            aria-label={`Editar la donación de ${d.donante}`}
            onClick={() => abrirEditar(d)}
          >
            <Icono nombre="editar" />
          </button>
        )}
      </>
    )
  }

  const filas = donacionesFiltradas.map((d) => ({
    id: d.id,
    celdas: [
      celda(d.donante, <Persona nombre={d.donante} />),
      formatoLempiras(d.monto),
      d.metodo,
      celda(d.estado, <EtiquetaEstado estado={d.estado} />),
      d.fecha,
      <span className="acciones-fila">
        {acciones(d)}
        <button
          type="button"
          className="boton-icono"
          title="Ver detalle"
          aria-label={`Ver detalle de la donación de ${d.donante}`}
          onClick={() => setDetalleId(d.id)}
        >
          <Icono nombre="ver" />
        </button>
      </span>,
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
        titulo="Donaciones"
        descripcion="Confirma o rechaza cada donación después de revisar el pago."
        columnas={['Donante', 'Monto', 'Método', 'Estado', 'Fecha', 'Acciones']}
        columnasNumericas={[1]}
        mensajeVacio="Aún no hay donaciones registradas."
        iconoVacio="donaciones"
        textoAgregar="Agregar donación"
        permiteDescargar
        cargando={cargando}
        columnaFecha={4}
        filas={filas}
        onAgregar={() => setMostrarForm(true)}
        onDescargar={(rango) => descargarExcel('/admin/exportar/donaciones', 'donaciones.xlsx', rango)}
        pestanas={
          <div className="pestanas" role="tablist" aria-label="Filtrar por estado">
            {PESTANAS.map((p) => (
              <button
                key={p.valor}
                type="button"
                role="tab"
                aria-selected={estado === p.valor}
                onClick={() => setEstado(p.valor)}
              >
                {p.texto}
                <span className="cuenta">
                  {deLaCampana.filter((d) => p.valor === 'Todos' || d.estado === p.valor).length}
                </span>
              </button>
            ))}
          </div>
        }
        filtros={
          <select value={campana} onChange={(e) => setCampana(e.target.value)} aria-label="Filtrar por campaña">
            <option value="Todas">Todas las campañas</option>
            {campanas.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        }
      />

      {mostrarForm && (
        <Modal titulo={editando ? 'Editar donación' : 'Agregar donación'} onCerrar={cerrarForm}>
          <FormularioDonacion
            donantes={donantes}
            metodos={metodos}
            valoresIniciales={editando ?? undefined}
            onGuardar={guardar}
            onCancelar={cerrarForm}
          />
        </Modal>
      )}

      {verComprobante && (
        <VisorComprobante donacion={verComprobante} onCerrar={() => setVerComprobante(null)} />
      )}

      {detalle && (
        <Modal titulo="Detalle de la donación" onCerrar={() => setDetalleId(null)}>
          <div className="detalle-cabecera">
            <span className="detalle-monto">{formatoLempiras(detalle.monto)}</span>
            <EtiquetaEstado estado={detalle.estado} />
          </div>
          <dl className="detalle">
            <div><dt>Donante</dt><dd>{detalle.donante}</dd></div>
            <div><dt>Fecha</dt><dd className="num">{detalle.fecha || '—'}</dd></div>
            <div><dt>Método de pago</dt><dd>{detalle.metodo}</dd></div>
            <div><dt>Moneda</dt><dd>{detalle.moneda || '—'}</dd></div>
            <div><dt>Origen (utm_campaign)</dt><dd>{detalle.origen}</dd></div>
            <div>
              <dt>Comprobante</dt>
              <dd>
                {detalle.tieneComprobante ? (
                  <button
                    type="button"
                    className="boton-secundario chico"
                    onClick={() => {
                      setDetalleId(null)
                      setVerComprobante(detalle)
                    }}
                  >
                    Ver comprobante
                  </button>
                ) : (
                  '—'
                )}
              </dd>
            </div>
          </dl>
          <div className="formulario-pie">
            {detalle.estado !== 'Confirmada' ? (
              acciones(detalle)
            ) : (
              <button type="button" className="boton-secundario" onClick={() => setDetalleId(null)}>
                Cerrar
              </button>
            )}
          </div>
        </Modal>
      )}
    </>
  )
}