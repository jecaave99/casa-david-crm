import { useEffect, useState } from 'react'
import TablaVacia from './TablaVacia.jsx'
import Icono from './Icono.jsx'
import { celda } from './utils/celdas.js'
import {
  obtenerRecibos,
  generarRecibo,
  descargarRecibo,
} from './services/recibosService.js'

export default function Recibos() {
  const [recibos, setRecibos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [generandoId, setGenerandoId] = useState(null)
  const [descargandoId, setDescargandoId] = useState(null)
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

  async function gestionarPDF(recibo) {
    try {
      setError('')

      if (!recibo.pdfDisponible) {
        setGenerandoId(recibo.id)

        await generarRecibo(recibo.id)

        const datosActualizados = await obtenerRecibos()
        setRecibos(datosActualizados)
      } else {
        setDescargandoId(recibo.id)
      }

      await descargarRecibo(recibo.id, recibo.numero)
    } catch (e) {
      setError(e.message || 'No se pudo procesar el PDF.')
    } finally {
      setGenerandoId(null)
      setDescargandoId(null)
    }
  }

  const filas = recibos.map((recibo) => {
    const ocupado = generandoId === recibo.id || descargandoId === recibo.id
    return {
      id: recibo.id,
      celdas: [
        celda(recibo.numero, <span className="con-icono num"><Icono nombre="recibos" tamano={18} />{recibo.numero}</span>),
        recibo.fecha,
        recibo.donante,
        recibo.documento,
        `${recibo.moneda} ${recibo.monto.toLocaleString('es-HN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        <button
          key={recibo.id}
          type="button"
          className="boton-secundario chico"
          disabled={ocupado}
          onClick={() => gestionarPDF(recibo)}
        >
          {ocupado ? <span className="girador" aria-hidden="true" /> : <Icono nombre="descargar" tamano={14} />}
          {generandoId === recibo.id
            ? 'Generando PDF...'
            : descargandoId === recibo.id
              ? 'Descargando...'
              : recibo.pdfDisponible
                ? 'Descargar PDF'
                : 'Generar y descargar PDF'}
        </button>,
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
        descripcion="Recibos de donación emitidos. El PDF se genera la primera vez que se descarga."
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
    </>
  )
}
