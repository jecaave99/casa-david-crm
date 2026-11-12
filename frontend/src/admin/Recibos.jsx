import { useEffect, useState } from 'react'
import TablaVacia from './TablaVacia.jsx'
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

  const filas = recibos.map((recibo) => ({
    id: recibo.id,
    celdas: [
      recibo.numero,
      recibo.fecha,
      recibo.donante,
      recibo.documento,
      `${recibo.moneda} ${recibo.monto.toFixed(2)}`,
      <button
        key={recibo.id}
        type="button"
        className="boton-secundario"
        disabled={
          generandoId === recibo.id ||
          descargandoId === recibo.id
        }
        onClick={() => gestionarPDF(recibo)}
      >
        {generandoId === recibo.id
          ? 'Generando PDF...'
          : descargandoId === recibo.id
            ? 'Descargando...'
            : recibo.pdfDisponible
              ? 'Descargar PDF'
              : 'Generar y descargar PDF'}
      </button>,
    ],
  }))

  return (
    <section>
      {cargando && <p>Cargando recibos...</p>}

      {error && (
        <p role="alert" style={{ color: 'red', marginBottom: '12px' }}>
          {error}
        </p>
      )}

      <TablaVacia
        titulo="Recibos"
        columnas={[
          'Número',
          'Fecha',
          'Nombre o razón social',
          'RTN / Identidad',
          'Valor',
          'Acciones',
        ]}
        mensajeVacio="Aún no hay recibos generados."
        filas={filas}
        columnaFecha={1}
      />
    </section>
  )
}