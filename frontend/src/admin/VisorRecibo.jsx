import { useEffect, useState } from 'react'
import Modal from './Modal'
import { verRecibo } from './services/recibosService'

export default function VisorRecibo({ recibo, onCerrar }) {
  const [archivo, setArchivo] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let urlCreada = null
    let cancelado = false

    verRecibo(recibo.id)
      .then((a) => {
        if (cancelado) {
          URL.revokeObjectURL(a.url)
          return
        }
        urlCreada = a.url
        setArchivo(a)
      })
      .catch((err) => !cancelado && setError(err.message))

    return () => {
      cancelado = true
      if (urlCreada) URL.revokeObjectURL(urlCreada)
    }
  }, [recibo.id])

  return (
    <Modal titulo={`Recibo ${recibo.numero}`} onCerrar={onCerrar}>
      {error && <p className="error">{error}</p>}
      {!archivo && !error && <p>Cargando recibo...</p>}
      {archivo && (
        <iframe
          src={archivo.url}
          title={`Recibo ${recibo.numero}`}
          style={{ width: '100%', height: '70vh' }}
        />
      )}
    </Modal>
  )
}