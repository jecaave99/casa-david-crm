import { useState } from 'react'
import Icono from './Icono.jsx'
import { guardarTema, temaGuardado } from './tema.js'

const OPCIONES = [
  { valor: 'claro', texto: 'Claro', icono: 'sol' },
  { valor: 'oscuro', texto: 'Oscuro', icono: 'luna' },
  { valor: 'auto', texto: 'Auto', icono: 'monitor' },
]

export default function SelectorTema() {
  const [tema, setTema] = useState(temaGuardado)

  function elegir(valor) {
    setTema(valor)
    guardarTema(valor)
  }

  return (
    <div className="segmentado completo" role="group" aria-label="Tema de la interfaz">
      {OPCIONES.map((o) => (
        <button
          key={o.valor}
          type="button"
          aria-pressed={tema === o.valor}
          title={o.valor === 'auto' ? 'Seguir al sistema operativo' : `Tema ${o.texto.toLowerCase()}`}
          onClick={() => elegir(o.valor)}
        >
          <Icono nombre={o.icono} tamano={14} />
          {o.texto}
        </button>
      ))}
    </div>
  )
}
