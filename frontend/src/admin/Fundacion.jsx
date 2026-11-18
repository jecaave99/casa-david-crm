import { useEffect, useState } from 'react'
import Formulario from './Formulario.jsx'
import Icono from './Icono.jsx'
import { useAvisos } from './avisos.js'
import { obtenerFundacion, guardarFundacion } from './services/fundacionService.js'

const campos = [
  { nombre: 'nombre_legal', etiqueta: 'Nombre legal', requerido: true, seccion: 'Información legal', ancho: 'completo' },
  { nombre: 'rtn', etiqueta: 'RTN', requerido: true, seccion: 'Información legal' },
  { nombre: 'numero_autorizacion_sar', etiqueta: 'Número de autorización SAR', seccion: 'Información legal' },
  { nombre: 'domicilio', etiqueta: 'Domicilio', seccion: 'Contacto', ancho: 'completo' },
  { nombre: 'telefono', etiqueta: 'Teléfono', tipo: 'tel', seccion: 'Contacto' },
  { nombre: 'correo', etiqueta: 'Correo', tipo: 'email', seccion: 'Contacto' },
  { nombre: 'firmante_nombre', etiqueta: 'Nombre del firmante', seccion: 'Firma de los recibos' },
  { nombre: 'firmante_cargo', etiqueta: 'Cargo del firmante', seccion: 'Firma de los recibos' },
]

const descripciones = {
  'Información legal': 'Identifica a la fundación ante el SAR en cada recibo.',
  Contacto: 'Aparece en el encabezado de los recibos.',
  'Firma de los recibos': 'Persona que firma los recibos de donación.',
}

export default function Fundacion() {
  const [datos, setDatos] = useState(null)
  const [error, setError] = useState('')
  // al cambiar la llave el formulario vuelve a los datos guardados
  const [llave, setLlave] = useState(0)
  const { avisar } = useAvisos()

  useEffect(() => {
    obtenerFundacion()
      .then(setDatos)
      .catch((e) => setError(e.message))
  }, [])

  async function guardar(nuevos) {
    const actualizados = await guardarFundacion(nuevos)
    setDatos(actualizados)
    avisar('Datos guardados.')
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

      {error && (
        <p className="alerta error" role="alert">
          <Icono nombre="alerta" />
          {error}
        </p>
      )}

      {!datos && !error && (
        <div className="ajustes" role="status" aria-label="Cargando datos de la fundación">
          {[0, 1, 2].map((n) => (
            <div key={n} className="ajustes-seccion" aria-hidden="true">
              <div><span className="esqueleto" style={{ width: 140, height: 14 }} /></div>
              <div className="panel">
                <span className="esqueleto" style={{ height: 38, marginBottom: 16 }} />
                <span className="esqueleto" style={{ height: 38, marginBottom: 16 }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {datos && (
        <div className="ajustes">
          <Formulario
            key={llave}
            campos={campos}
            valoresIniciales={datos}
            onGuardar={guardar}
            onCancelar={descartar}
            disposicion="ajustes"
            descripciones={descripciones}
            textoCancelar="Descartar cambios"
          />
        </div>
      )}
    </section>
  )
}
