import { useState } from 'react'
import { use } from 'react'

const hoy = new Date().toLocaleDateString('en-CA') // formato AAAA-MM-DD

export default function FormularioDonacion({ donantes, onGuardar, onCancelar }) {
  const [datos, setDatos] = useState({
    donante: '',
    monto: '',
    moneda: 'HNL',
    frecuencia: 'Única',
    metodo: 'Transferencia',
    estado: 'Pendiente',
    fecha: hoy,
  })
  const [errores, setErrores] = useState({})

  function handleChange(e) {
    const { name, value } = e.target
    setDatos({ ...datos, [name]: value })
  }

  function validar() {
    const nuevos = {}
    if (!datos.donante) nuevos.donante = 'Selecciona un donante.'
    if (!datos.monto || Number(datos.monto) <= 0) nuevos.monto = 'El monto debe ser mayor que 0.'
    if (!datos.fecha) nuevos.fecha = 'Indica la fecha.'
    return nuevos
  }

  function handleSubmit(e) {
    e.preventDefault()
    const nuevos = validar()
    setErrores(nuevos)
    if (Object.keys(nuevos).length > 0) return
    onGuardar({ ...datos, monto: Number(datos.monto) })
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="campo">
        <label htmlFor="donante">Donante</label>
        <select id="donante" name="donante" value={datos.donante} onChange={handleChange}>
          <option value="">Selecciona...</option>
          {donantes.map((d) => (
            <option key={d.id} value={d.nombre}>{d.nombre}</option>
          ))}
        </select>
        {errores.donante && <span className="error">{errores.donante}</span>}
      </div>

      <div className="campo">
        <label htmlFor="monto">Monto</label>
        <input id="monto" name="monto" type="number" min="0" value={datos.monto} onChange={handleChange} />
        {errores.monto && <span className="error">{errores.monto}</span>}
      </div>

      <div className="campo">
        <label htmlFor="moneda">Moneda</label>
        <select id="moneda" name="moneda" value={datos.moneda} onChange={handleChange}>
          <option value="HNL">HNL</option>
          {/* <option value="USD">USD</option> */}
        </select>
      </div>

        {/*<div className="campo">
        <label htmlFor="frecuencia">Frecuencia</label>
        <select id="frecuencia" name="frecuencia" value={datos.frecuencia} onChange={handleChange}>
          <option value="Única">Única</option>
          <option value="Mensual">Mensual</option>
        </select>
      </div>]*/}

      <div className="campo">
        <label htmlFor="metodo">Método</label>
        <select id="metodo" name="metodo" value={datos.metodo} onChange={handleChange}>
          <option value="Transferencia">Transferencia</option>
          <option value="Tarjeta">Tarjeta</option>
        </select>
      </div>

      <div className="campo">
        <label htmlFor="fecha">Fecha</label>
        <input id="fecha" name="fecha" type="date" value={datos.fecha} onChange={handleChange} />
        {errores.fecha && <span className="error">{errores.fecha}</span>}
      </div>

      <div className="acciones">
        <button type="button" className="boton-secundario" onClick={onCancelar}>Cancelar</button>
        <button type="submit" className="boton">Guardar</button>
      </div>
    </form>
  )
}