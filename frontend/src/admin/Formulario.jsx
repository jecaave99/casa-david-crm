import { useState } from 'react'

// Formulario sencillo a partir de una lista de campos.
// Cada campo: { nombre, etiqueta, tipo: 'text' | 'email' | 'password' | 'select' | 'checkbox', opciones, requerido }
export default function Formulario({ campos, onGuardar, onCancelar }) {
  const [datos, setDatos] = useState(() =>
    Object.fromEntries(
      campos.map((c) => [c.nombre, c.tipo === 'checkbox' ? true : c.tipo === 'select' ? c.opciones[0] : ''])
    )
  )
  const [errores, setErrores] = useState({})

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

  function handleSubmit(e) {
    e.preventDefault()
    const nuevos = validar()
    setErrores(nuevos)
    if (Object.keys(nuevos).length > 0) return
    onGuardar(datos)
  }

  return (
    <form onSubmit={handleSubmit}>
      {campos.map((c) =>
        c.tipo === 'checkbox' ? (
          <label key={c.nombre} className="campo campo-check">
            <input type="checkbox" name={c.nombre} checked={datos[c.nombre]} onChange={handleChange} />
            <span>{c.etiqueta}</span>
          </label>
        ) : (
          <div key={c.nombre} className="campo">
            <label htmlFor={c.nombre}>{c.etiqueta}</label>
            {c.tipo === 'select' ? (
              <select id={c.nombre} name={c.nombre} value={datos[c.nombre]} onChange={handleChange}>
                {c.opciones.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            ) : (
              <input id={c.nombre} name={c.nombre} type={c.tipo || 'text'} value={datos[c.nombre]} onChange={handleChange} />
            )}
            {errores[c.nombre] && <span className="error">{errores[c.nombre]}</span>}
          </div>
        )
      )}

      <div className="acciones">
        <button type="button" className="boton-secundario" onClick={onCancelar}>Cancelar</button>
        <button type="submit" className="boton">Guardar</button>
      </div>
    </form>
  )
}
