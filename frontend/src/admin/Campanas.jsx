import { useState, useEffect } from 'react'
import TablaVacia from './TablaVacia.jsx'
import Modal from './Modal.jsx'
import Formulario from './Formulario.jsx'
import { obtenerCampanas, crearCampana, actualizarCampana } from './services/campanasService.js'
import { formatoLempiras } from './utils/formato.js'

const campos = [
  { nombre: 'nombre', etiqueta: 'Nombre', requerido: true },
  { nombre: 'utm_source', etiqueta: 'Fuente (utm_source)', requerido: true },
  { nombre: 'utm_medium', etiqueta: 'Medio (utm_medium)', requerido: true },
  { nombre: 'utm_campaign', etiqueta: 'Código de Campaña (utm_campaign)', requerido: true },
 // { nombre: 'activa', etiqueta: 'Campaña activa', tipo: 'checkbox' },
]

export default function Campanas() {
  // HOY: solo se guardan en memoria; MAÑANA: irán a la API
  const [campanas, setCampanas] = useState([])
  const [mostrarForm, setMostrarForm] = useState(false)
  const [editando, setEditando] = useState(null) // Estado para almacenar la campaña que se está editando
  const [error, setError] = useState('') // Estado para almacenar errores

  useEffect(() => {
    obtenerCampanas()
    .then(setCampanas)
    .catch(() => setError('No se pudieron cargar las campañas.'))
  }, [])

  function cerrarForm(){
    setMostrarForm(false)
    setEditando(null)
  }

  function abrirEditar(c){
    setEditando(c)
    setMostrarForm(true)
  }
  async function guardar(datos) {
    if (editando) {
      await actualizarCampana(editando.id, datos)
    } else {
      await crearCampana(datos)
    }
    // La API no devuelve los conteos al crear/editar, así que recargamos la lista
    setCampanas(await obtenerCampanas())
    cerrarForm()
  }

  const filas = campanas.map((c) => ({
    id: c.id,
    celdas: [c.nombre,
      c.fuente || '—',
      c.medio || '—',
      c.donaciones,
      formatoLempiras(c.total),
      c.confirmadas,
      <button key="editar" type="button" className="boton-secundario" onClick={() => abrirEditar(c)}>
        Editar
      </button>,
      ],
  }))

 

  return (
    <>
      {error && <p className="error">{error}</p>}

      <TablaVacia
        titulo="Campañas"
        columnas={['Nombre', 'Fuente', 'Medio', 'Donaciones', 'Total', 'Confirmadas', 'Acciones']}
        mensajeVacio="Aún no hay campañas creadas."
        textoAgregar="Agregar campaña"
    
        filas={filas}
        onAgregar={() => setMostrarForm(true)}
      />

      {mostrarForm && (
        <Modal titulo={editando ? 'Editar campaña' : 'Agregar campaña'} onCerrar={cerrarForm}>
          <Formulario
            campos={campos}
            valoresIniciales={
              editando
                ? {
                    nombre: editando.nombre,
                    utm_source: editando.fuente,
                    utm_medium: editando.medio,
                    utm_campaign: editando.codigo,
                  }
                : undefined
            }
            onGuardar={guardar}
            onCancelar={cerrarForm}
          />
        </Modal>
      )}
    </>
  )
}
