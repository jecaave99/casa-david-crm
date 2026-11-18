import { useState } from 'react'
import Icono from './Icono.jsx'

// Formulario sencillo a partir de una lista de campos.
// Cada campo: { nombre, etiqueta, tipo: 'text' | 'email' | 'password' | 'select' | 'checkbox', opciones, requerido }
// Opcionales: seccion (agrupa campos bajo un título) y ancho: 'completo'.
// disposicion="ajustes" pone el título de cada sección a la izquierda (se usa en Datos de la fundación)
export default function Formulario({
  campos,
  valoresIniciales = {},
  onGuardar,
  onCancelar,
  disposicion = 'modal',
  descripciones = {},
  textoCancelar = 'Cancelar',
}) {
  const [datos, setDatos] = useState(() =>
    Object.fromEntries(
      campos.map((c) => [
        c.nombre,
        valoresIniciales[c.nombre] ?? (c.tipo === 'checkbox' ? true : c.tipo === 'select' ? c.opciones[0] : ''),
      ])
    )
  )
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [guardando, setGuardando] = useState(false)

  function handleChange(e) {
    const { name, value, type, checked } = e.target
    setDatos({ ...datos, [name]: type === 'checkbox' ? checked : value })
  }

  function validar() {
    const nuevos = {}
    campos.forEach((c) => {
      if (c.requerido && !String(datos[c.nombre]).trim()) nuevos[c.nombre] = `Indica ${c.etiqueta.toLowerCase()}.`
    })
    return nuevos
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const nuevos = validar()
    setErrores(nuevos)
    setErrorGeneral('')
    if (Object.keys(nuevos).length > 0) return

    setGuardando(true)
    try {
      await onGuardar(datos)
    } catch (err) {
      if (err.errores) {
        // Laravel manda { campo: ['mensaje', ...] }; mostramos el primero de cada campo
        const delServidor = {}
        for (const [campo, mensajes] of Object.entries(err.errores)) {
          delServidor[campo] = mensajes[0]
        }
        setErrores(delServidor)
      } else {
        setErrorGeneral(err.message || 'No se pudo guardar.')
      }
    } finally {
      setGuardando(false)
    }
  }

  function dibujarCampo(c) {
    if (c.tipo === 'checkbox') {
      return (
        <label key={c.nombre} className="campo campo-check ancho-completo">
          <input type="checkbox" name={c.nombre} checked={datos[c.nombre]} onChange={handleChange} />
          <span>{c.etiqueta}</span>
        </label>
      )
    }
    const error = errores[c.nombre]
    const idError = `${c.nombre}-error`
    return (
      <div key={c.nombre} className={`campo${error ? ' con-error' : ''}${c.ancho === 'completo' ? ' ancho-completo' : ''}`}>
        <label htmlFor={c.nombre}>
          {c.etiqueta}
          {c.requerido && <span className="obligatorio" title="Obligatorio" aria-hidden="true">*</span>}
        </label>
        {c.tipo === 'select' ? (
          <select id={c.nombre} name={c.nombre} value={datos[c.nombre]} onChange={handleChange} aria-describedby={error ? idError : undefined}>
            {c.opciones.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        ) : (
          <input
            id={c.nombre}
            name={c.nombre}
            type={c.tipo || 'text'}
            value={datos[c.nombre]}
            onChange={handleChange}
            aria-required={c.requerido || undefined}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? idError : undefined}
          />
        )}
        {error && (
          <span className="error" id={idError}>
            <Icono nombre="alerta" tamano={14} />
            {error}
          </span>
        )}
      </div>
    )
  }

  // Agrupa los campos por sección, en el orden en que vienen
  const secciones = []
  campos.forEach((c) => {
    const titulo = c.seccion ?? ''
    const ultima = secciones[secciones.length - 1]
    if (ultima && ultima.titulo === titulo) ultima.campos.push(c)
    else secciones.push({ titulo, campos: [c] })
  })

  const enAjustes = disposicion === 'ajustes'

  return (
    <form onSubmit={handleSubmit}>
      {secciones.map((seccion) =>
        enAjustes ? (
          <div key={seccion.titulo} className="ajustes-seccion">
            <div>
              <h2>{seccion.titulo}</h2>
              {descripciones[seccion.titulo] && <p>{descripciones[seccion.titulo]}</p>}
            </div>
            <div className="panel formulario-rejilla">{seccion.campos.map(dibujarCampo)}</div>
          </div>
        ) : seccion.titulo ? (
          <fieldset key={seccion.titulo} className="formulario-seccion">
            <legend>{seccion.titulo}</legend>
            <div className="formulario-rejilla">{seccion.campos.map(dibujarCampo)}</div>
          </fieldset>
        ) : (
          <div key="sin-seccion">{seccion.campos.map(dibujarCampo)}</div>
        )
      )}

      {errorGeneral && (
        <p className="alerta error" role="alert">
          <Icono nombre="alerta" />
          {errorGeneral}
        </p>
      )}

      <div className="formulario-pie">
        <button type="button" className="boton-secundario" onClick={onCancelar} disabled={guardando}>{textoCancelar}</button>
        <button type="submit" className="boton" disabled={guardando}>
          {guardando && <span className="girador" aria-hidden="true" />}
          {guardando ? 'Guardando...' : 'Guardar'}
        </button>
      </div>
    </form>
  )
}
