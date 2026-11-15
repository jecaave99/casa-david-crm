import { useEffect, useState } from 'react'
import Formulario from './Formulario.jsx'
import { obtenerFundacion, guardarFundacion } from './services/fundacionService.js'

const campos = [
  { nombre: 'nombre_legal', etiqueta: 'Nombre legal', requerido: true },
  { nombre: 'rtn', etiqueta: 'RTN', requerido: true },
  { nombre: 'domicilio', etiqueta: 'Domicilio' },
  { nombre: 'telefono', etiqueta: 'Teléfono', tipo: 'tel' },
  { nombre: 'correo', etiqueta: 'Correo', tipo: 'email' },
  { nombre: 'firmante_nombre', etiqueta: 'Nombre del firmante' },
  { nombre: 'firmante_cargo', etiqueta: 'Cargo del firmante' },
  { nombre: 'numero_autorizacion_sar', etiqueta: 'Número de autorización SAR' },
]

export default function Fundacion() {
  const [datos, setDatos] = useState(null)
  const [error, setError] = useState('')
  const [guardado, setGuardado] = useState(false)
  // al cambiar la llave el formulario vuelve a los datos guardados
  const [llave, setLlave] = useState(0)

  useEffect(() => {
    obtenerFundacion()
      .then(setDatos)
      .catch((e) => setError(e.message))
  }, [])

  async function guardar(nuevos) {
    const actualizados = await guardarFundacion(nuevos)
    setDatos(actualizados)
    setGuardado(true)
    setTimeout(() => setGuardado(false), 3000)
  }

  function descartar() {
    setLlave((k) => k + 1)
  }

  return (
    <section>
      <div className="encabezado">
        <div>
          <h1>Datos de la fundación</h1>
          <p className="descripcion">
            Estos datos aparecen en los recibos. Si los cambias, solo afecta a los recibos nuevos.
          </p>
        </div>
      </div>

      {error && <p className="error">{error}</p>}
      {!datos && !error && <p>Cargando...</p>}

      {datos && (
        <div className="panel-formulario">
          <Formulario
            key={llave}
            campos={campos}
            valoresIniciales={datos}
            onGuardar={guardar}
            onCancelar={descartar}
          />
          {guardado && <p className="exito">Datos guardados.</p>}
        </div>
      )}
    </section>
  )
}
