import { useEffect, useState } from 'react'
import TablaVacia from './TablaVacia.jsx'
import Modal from './Modal.jsx'
import FormularioDonacion from './FormularioDonacion.jsx'
import { obtenerDonaciones, crearDonacion, obtenerMetodosPago } from './services/donacionesService.js'
import { obtenerDonantes } from './services/donantesService.js'
import { descargarExcel } from './services/exportService.js'

export default function Donaciones() {
  const [donaciones, setDonaciones] = useState([])
  const [donantes, setDonantes] = useState([])
  const [metodos, setMetodos] = useState([])
  const [estado, setEstado] = useState('Todos')
  const [mostrarForm, setMostrarForm] = useState(false)

  useEffect(() => {
    const cargar = async () => {
      const [dataDonaciones, dataDonantes, dataMetodos] = await Promise.all([
        obtenerDonaciones(),
        obtenerDonantes(),
        obtenerMetodosPago(),
      ])
      setDonaciones(dataDonaciones)
      setDonantes(dataDonantes)
      setMetodos(dataMetodos)
    }
    cargar()
  }, [])

  async function guardar(datos) {
    // Si falla, el error sube al formulario, que lo muestra
    const nueva = await crearDonacion(datos)
    setDonaciones((anteriores) => [nueva, ...anteriores])
    setMostrarForm(false)
  }

  const donacionesFiltradas = donaciones.filter(
    (d) => estado === 'Todos' || d.estado === estado
  )

  const filas = donacionesFiltradas.map((d) => ({
    id: d.id,
    celdas: [d.donante, d.monto, d.metodo, d.estado, d.fecha, '—'],
  }))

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
          <select value={estado} onChange={(e) => setEstado(e.target.value)}>
            <option value="Todos">Todos los estados</option>
            <option value="Pendiente">Pendiente</option>
            <option value="Confirmada">Confirmada</option>
            <option value="Rechazada">Rechazada</option>
          </select>
        }
      />

      {mostrarForm && (
        <Modal titulo="Agregar donación" onCerrar={() => setMostrarForm(false)}>
          <FormularioDonacion
             donantes={donantes}
            metodos={metodos}
            onGuardar={guardar}
            onCancelar={() => setMostrarForm(false)}
          />
        </Modal>
      )}
    </>
  )
}