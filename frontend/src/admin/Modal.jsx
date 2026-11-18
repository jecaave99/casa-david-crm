import { useEffect } from 'react'
import Icono from './Icono.jsx'

export default function Modal({ titulo, onCerrar, angosto = false, children }) {
  // Escape cierra el modal, igual que el clic fuera de él
  useEffect(() => {
    function alPresionar(e) {
      if (e.key === 'Escape') onCerrar()
    }
    document.addEventListener('keydown', alPresionar)
    return () => document.removeEventListener('keydown', alPresionar)
  }, [onCerrar])

  return (
    <div className="modal-fondo" onClick={onCerrar}>
      <div
        className={`modal${angosto ? ' angosto' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-encabezado">
          <h2>{titulo}</h2>
          <button type="button" className="boton-icono" aria-label="Cerrar" title="Cerrar" onClick={onCerrar}>
            <Icono nombre="cerrar" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
