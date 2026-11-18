import { useCallback, useMemo, useRef, useState } from 'react'
import { ContextoAvisos } from './avisos.js'
import Modal from './Modal.jsx'
import Icono from './Icono.jsx'

// Avisos y confirmaciones del panel, en lugar de alert() y confirm() del navegador
export default function Avisos({ children }) {
  const [lista, setLista] = useState([])
  const [pregunta, setPregunta] = useState(null)
  const siguienteId = useRef(1)

  const quitar = useCallback((id) => {
    setLista((anteriores) => anteriores.filter((a) => a.id !== id))
  }, [])

  const avisar = useCallback((mensaje, tipo = 'exito') => {
    const id = siguienteId.current++
    setLista((anteriores) => [...anteriores, { id, mensaje, tipo }])
    setTimeout(() => quitar(id), tipo === 'error' ? 7000 : 4000)
  }, [quitar])

  const confirmar = useCallback((opciones) => {
    return new Promise((resolver) => setPregunta({ ...opciones, resolver }))
  }, [])

  function responder(valor) {
    pregunta.resolver(valor)
    setPregunta(null)
  }

  const valor = useMemo(() => ({ avisar, confirmar }), [avisar, confirmar])

  return (
    <ContextoAvisos.Provider value={valor}>
      {children}

      {pregunta && (
        <Modal titulo={pregunta.titulo} onCerrar={() => responder(false)} angosto>
          <p className="modal-texto">{pregunta.mensaje}</p>
          <div className="formulario-pie">
            <button type="button" className="boton-secundario" onClick={() => responder(false)}>
              Cancelar
            </button>
            <button type="button" className={`boton${pregunta.peligro ? ' peligro' : ''}`} onClick={() => responder(true)} autoFocus>
              {pregunta.textoConfirmar || 'Confirmar'}
            </button>
          </div>
        </Modal>
      )}

      <div className="avisos" role="status" aria-live="polite">
        {lista.map((aviso) => (
          <div key={aviso.id} className={`aviso-flotante ${aviso.tipo}`}>
            <Icono nombre={aviso.tipo === 'error' ? 'alerta' : 'listo'} tamano={18} />
            <p>{aviso.mensaje}</p>
            <button type="button" className="boton-icono" aria-label="Cerrar aviso" onClick={() => quitar(aviso.id)}>
              <Icono nombre="cerrar" tamano={14} />
            </button>
          </div>
        ))}
      </div>
    </ContextoAvisos.Provider>
  )
}
