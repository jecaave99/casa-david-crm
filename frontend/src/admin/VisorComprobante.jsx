import { useEffect, useState } from 'react'
import Modal from './Modal.jsx'
import { obtenerComprobante } from './services/donacionesService.js'

export default function VisorComprobante({ donacion, onCerrar }) {
  const [archivo, setArchivo] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let urlCreada = null
    let cancelado = false

    obtenerComprobante(donacion.id)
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
  }, [donacion.id])

  return (
    <Modal titulo={`Comprobante de ${donacion.donante}`} onCerrar={onCerrar}>
      {error && <p className="error">{error}</p>}
      {!archivo && !error && <p>Cargando comprobante...</p>}
      {archivo?.tipo === 'application/pdf' && (
        <iframe src={archivo.url} title="Comprobante" style={{ width: '100%', height: '70vh' }} />
      )}
      {archivo && archivo.tipo !== 'application/pdf' && (
        <img src={archivo.url} alt="Comprobante" style={{ maxWidth: '100%', maxHeight: '70vh' }} />
      )}
    </Modal>
  )
}