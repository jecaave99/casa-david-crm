import { useState } from 'react'
import Icono from './Icono.jsx'

export default function FormularioDonacion({ donantes, metodos, onGuardar, onCancelar, valoresIniciales }) {
  const [datos, setDatos] = useState({
    donante_id: valoresIniciales ? String(valoresIniciales.donante_id ?? valoresIniciales.donanteId) : '',
    monto: valoresIniciales ? String(valoresIniciales.monto) : '',
    moneda: 'HNL',
    metodo_pago_id: valoresIniciales?.metodoPagoId ? String(valoresIniciales.metodoPagoId) : '',
    referencia: valoresIniciales?.referencia ?? '',
  })
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [guardando, setGuardando] = useState(false)

  function handleChange(e) {
    const { name, value } = e.target
    setDatos({ ...datos, [name]: value })
  }

  function validar() {
    const nuevos = {}
    if (!datos.donante_id) nuevos.donante_id = 'Selecciona un donante.'
    if (!datos.monto || Number(datos.monto) <= 0) nuevos.monto = 'El monto debe ser mayor que 0.'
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
      await onGuardar({
        donante_id: Number(datos.donante_id),
        monto: Number(datos.monto),
        moneda: datos.moneda,
        metodo_pago_id: datos.metodo_pago_id ? Number(datos.metodo_pago_id) : null,
        referencia: datos.referencia || null,
      })
    } catch (err) {
      if (err.errores) {
        // Laravel manda { campo: ['mensaje', ...] }; mostramos el primero de cada campo
        const delServidor = {}
        for (const [campo, mensajes] of Object.entries(err.errores)) {
          delServidor[campo] = mensajes[0]
        }
        setErrores(delServidor)
      } else {
        setErrorGeneral(err.message || 'No se pudo guardar la donación.')
      }
    } finally {
      setGuardando(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className={`campo${errores.donante_id ? ' con-error' : ''}`}>
        <label htmlFor="donante_id">Donante<span className="obligatorio" title="Obligatorio" aria-hidden="true">*</span></label>
        <select id="donante_id" name="donante_id" value={datos.donante_id} onChange={handleChange}>
          <option value="">Selecciona...</option>
          {donantes.map((d) => (
            <option key={d.id} value={d.id}>{d.nombre}</option>
          ))}
        </select>
        {errores.donante_id && <span className="error"><Icono nombre="alerta" tamano={14} />{errores.donante_id}</span>}
      </div>

      <div className={`campo${errores.monto ? ' con-error' : ''}`}>
        <label htmlFor="monto">Monto<span className="obligatorio" title="Obligatorio" aria-hidden="true">*</span></label>
        <input id="monto" name="monto" type="number" min="0" step="0.01" value={datos.monto} onChange={handleChange} />
        {errores.monto && <span className="error"><Icono nombre="alerta" tamano={14} />{errores.monto}</span>}
      </div>

    

      <div className="campo">
        <label htmlFor="metodo_pago_id">Método de pago</label>
        <select id="metodo_pago_id" name="metodo_pago_id" value={datos.metodo_pago_id} onChange={handleChange}>
          <option value="">Sin especificar</option>
          {metodos.map((m) => (
            <option key={m.id} value={m.id}>{m.nombre}</option>
          ))}
        </select>
        {errores.metodo_pago_id && <span className="error"><Icono nombre="alerta" tamano={14} />{errores.metodo_pago_id}</span>}
      </div>

      <div className="campo">
        <label htmlFor="referencia">Referencia (opcional)</label>
        <input id="referencia" name="referencia" type="text" value={datos.referencia} onChange={handleChange} />
        {errores.referencia && <span className="error"><Icono nombre="alerta" tamano={14} />{errores.referencia}</span>}
      </div>

      {errorGeneral && (
        <p className="alerta error" role="alert">
          <Icono nombre="alerta" />
          {errorGeneral}
        </p>
      )}

      <div className="formulario-pie">
        <button type="button" className="boton-secundario" onClick={onCancelar} disabled={guardando}>Cancelar</button>
        <button type="submit" className="boton" disabled={guardando}>
          {guardando && <span className="girador" aria-hidden="true" />}
          {guardando ? 'Guardando...' : 'Guardar'}
        </button>
      </div>
    </form>
  )
}