import { useEffect, useState } from 'react'
import TablaVacia from './TablaVacia.jsx'
import Modal from './Modal.jsx'
import FormularioDonacion from './FormularioDonacion.jsx'
import { obtenerDonaciones, crearDonacion, obtenerMetodosPago } from './services/donacionesService.js'
import { obtenerDonantes } from './services/donantesService.js'
import { descargarExcel } from './services/exportService.js'
import { cambiarEstadoDonacion } from './services/donacionesService.js'
import { formatoLempiras } from './utils/formato.js'
import { actualizarDonacion } from './services/donacionesService.js' 
import EtiquetaEstado from './EtiquetaEstado.jsx' // Importa el componente etiquetaestado para mostrar el estado de la donación en diferentes colores
import VisorComprobante from './VisorComprobante.jsx'


export default function Donaciones() {
  const [donaciones, setDonaciones] = useState([])
  const [donantes, setDonantes] = useState([])
  const [metodos, setMetodos] = useState([])
  const [estado, setEstado] = useState('Todos')
  const [mostrarForm, setMostrarForm] = useState(false)
  const [verComprobante, setVerComprobante] = useState(null) // Estado para almacenar la donación cuyo comprobante se está visualizando
  const [campana, setCampana] = useState('Todas')
  const [editando, setEditando] = useState(null) // Estado para almacenar la donación que se está editando
  const [error, setError] = useState('')

  useEffect(() => {
    const cargar = async () => {
      try { 
        const [dataDonaciones, dataDonantes, dataMetodos] = await Promise.all([
          obtenerDonaciones(),
          obtenerDonantes(),
          obtenerMetodosPago(),
        ])
      setDonaciones(dataDonaciones)
      setDonantes(dataDonantes)
      setMetodos(dataMetodos)
    } catch {
        setError('No se pudieron cargar las donaciones.')
      }
       }
    cargar()
  }, [])

  function cerrarForm() {
  setMostrarForm(false)
  setEditando(null)
}

  async function guardar(datos) {
    // Si falla, el error sube al formulario, que lo muestra
    const nueva = await crearDonacion(datos)
    setDonaciones((anteriores) => [nueva, ...anteriores])
    setMostrarForm(false)
  }


  const campanas = [...new Set(donaciones.map((d) => d.campana).filter(Boolean))]
  const donacionesFiltradas = donaciones.filter(
    (d) => 
      (estado === 'Todos' || d.estado === estado) &&
    (campana === 'Todas' || d.campana === campana)
  )

  const filas = donacionesFiltradas.map((d) => ({
    id: d.id,
    celdas: [d.donante, formatoLempiras(d.monto), d.metodo, <EtiquetaEstado estado={d.estado} />, d.fecha, d.estado === 'Pendiente' ? (
  <span className="acciones">
    {d.tieneComprobante && ( // Muestra el botón solo si hay comprobante  
  <button type="button" className="boton-secundario" onClick={() => setVerComprobante(d)}>
    Ver comprobante
  </button>

)}
  {d.estado === 'Pendiente' && (
    <>
      <button type="button" className="boton" onClick={() => cambiarEstado(d, 'confirmada')}>Confirmar</button>
      <button type="button" className="boton-secundario" onClick={() => cambiarEstado(d, 'rechazada')}>Rechazar</button>
    </>
  )}
  {d.estado !== 'Confirmada' && (
    <button type="button" className="boton-secundario" onClick={() => { setEditando(d); setMostrarForm(true) }}>
      Editar
    </button>
  )}
  {d.estado === 'Confirmada' && '—'}
</span>
) : '—'],

  }))

  async function cambiarEstado(donacion, nuevoEstado) { // 'confirmada' o 'rechazada'
  const accion = nuevoEstado === 'confirmada' ? 'confirmar' : 'rechazar'
  const mensaje = `¿Seguro que quieres ${accion} la donación de ${donacion.donante} por ${formatoLempiras(donacion.monto)}?`
  if (!window.confirm(mensaje)) return

  try {
    await cambiarEstadoDonacion(donacion.id, nuevoEstado)
    setDonaciones((anteriores) =>
      anteriores.map((d) =>
        d.id === donacion.id
          ? { ...d, estado: nuevoEstado === 'confirmada' ? 'Confirmada' : 'Rechazada' }
          : d
      )
    )
  } catch (err) {
    alert(err.message || 'No se pudo actualizar la donación.')
  }
}



async function guardar(datos) {
  if (editando) {
    const actualizada = await actualizarDonacion(editando.id, datos)
    setDonaciones((anteriores) => anteriores.map((d) => (d.id === actualizada.id ? actualizada : d)))
  } else {
    const nueva = await crearDonacion(datos)
    setDonaciones((anteriores) => [nueva, ...anteriores])
  }
  cerrarForm()
}
  

  return (
    <>
      <TablaVacia
        titulo="Donaciones"
        columnas={['Donante', 'Monto', 'Método', 'Estado', 'Fecha', 'Acciones']}
        mensajeVacio="Aún no hay donaciones registradas."
        textoAgregar="Agregar donación"
        permiteDescargar
        columnaFecha={4}
        filas={filas}
        onAgregar={() => setMostrarForm(true)}
        onDescargar={(rango) => descargarExcel('/admin/exportar/donaciones', 'donaciones.xlsx', rango)}
        filtros={
            <>
          <select value={estado} onChange={(e) => setEstado(e.target.value)}>
            <option value="Todos">Todos los estados</option>
            <option value="Pendiente">Pendiente</option>
            <option value="Confirmada">Confirmada</option>
            <option value="Rechazada">Rechazada</option>
          </select>
          <select value={campana} onChange={(e) => setCampana(e.target.value)}>
            <option value="Todas">Todas las campañas</option>
            {campanas.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
         </>
          }
      />

      {mostrarForm && (
        <Modal titulo={editando ? 'Editar donación' : 'Agregar donación'} onCerrar={cerrarForm}> 
          <FormularioDonacion
             donantes={donantes}
            metodos={metodos}
            valoresIniciales={editando ?? undefined}
            onGuardar={guardar}
            onCancelar={cerrarForm}
          />
        </Modal>
        
      )}
       {verComprobante && (
          <VisorComprobante donacion={verComprobante} onCerrar={() => setVerComprobante(null)} />
        )}
    </>
  )
}