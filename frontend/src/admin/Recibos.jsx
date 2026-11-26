import { useEffect, useState } from 'react'
import TablaVacia from './TablaVacia.jsx'
import Icono from './Icono.jsx'
import EtiquetaEstado from './EtiquetaEstado.jsx'
import VisorRecibo from './VisorRecibo.jsx'
import { celda } from './utils/celdas.js'
import { obtenerRecibos, descargarRecibo } from './services/recibosService.js'

export default function Recibos() {
  const [recibos, setRecibos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [descargandoId, setDescargandoId] = useState(null)
  const [verReciboAbierto, setVerReciboAbierto] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let activo = true

    obtenerRecibos()
      .then((datos) => {
        if (activo) setRecibos(datos)
      })
      .catch((e) => {
        if (activo) {
          setError(e.message || 'No se pudieron cargar los recibos.')
        }
      })
      .finally(() => {
        if (activo) setCargando(false)
      })

    return () => {
      activo = false
    }
  }, [])

  async function descargarPDF(recibo) {
    try {
      setError('')
      setDescargandoId(recibo.id)
      await descargarRecibo(recibo.id, recibo.numero)
    } catch (e) {
      setError(e.message || 'No se pudo descargar el recibo.')
    } finally {
      setDescargandoId(null)
    }
  }

  const filas = recibos.map((recibo) => {
    const ocupado = descargandoId === recibo.id
    return {
      id: recibo.donacionId,
      celdas: [
        recibo.pendiente
          ? '—'
          : celda(recibo.numero, <span className="con-icono num"><Icono nombre="recibos" tamano={18} />{recibo.numero}</span>),
        recibo.fecha,
        recibo.donante,
        recibo.documento,
        `${recibo.moneda} ${recibo.monto.toLocaleString('es-HN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        recibo.pendiente ? (
          <EtiquetaEstado estado="Pendiente" />
        ) : (
          <span className="acciones-fila">
            <button
              type="button"
              className="boton-icono"
              title="Ver recibo"
              aria-label={`Ver el recibo ${recibo.numero}`}
              onClick={() => setVerReciboAbierto(recibo)}
            >
              <Icono nombre="ver" />
            </button>
            <button
              type="button"
              className="boton-secundario chico"
              disabled={ocupado}
              onClick={() => descargarPDF(recibo)}
            >
              {ocupado ? <span className="girador" aria-hidden="true" /> : <Icono nombre="descargar" tamano={14} />}
              {ocupado ? 'Descargando...' : 'Descargar PDF'}
            </button>
          </span>
        ),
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
        titulo="Recibos"
        descripcion="El recibo se genera automáticamente al confirmar la donación. Mientras tanto aparece como pendiente."
        columnas={[
          'Número',
          'Fecha',
          'Nombre o razón social',
          'RTN / Identidad',
          'Valor',
          'Acciones',
        ]}
        columnasNumericas={[4]}
        mensajeVacio="Aún no hay recibos generados."
        iconoVacio="recibos"
        cargando={cargando}
        filas={filas}
        columnaFecha={1}
      />

      {verReciboAbierto && (
        <VisorRecibo recibo={verReciboAbierto} onCerrar={() => setVerReciboAbierto(null)} />
      )}
    </>
  )
}