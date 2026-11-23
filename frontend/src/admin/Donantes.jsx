import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import TablaVacia from './TablaVacia.jsx'
import Modal from './Modal.jsx'
import Formulario from './Formulario.jsx'
import Icono from './Icono.jsx'
import { Persona } from './Avatar.jsx'
import { celda } from './utils/celdas.js'
import { useAvisos } from './avisos.js'
import { obtenerDonantes, crearDonante, actualizarDonante } from './services/donantesService.js'
import { descargarExcel } from './services/exportService.js'

const campos = [
  { nombre: 'nombre', etiqueta: 'Nombre', requerido: true },
  { nombre: 'tipo_persona', etiqueta: 'Tipo', tipo: 'select', opciones: ['Particular', 'Empresa'] },
  { nombre: 'correo', etiqueta: 'Correo', tipo: 'email', requerido: true },
  { nombre: 'telefono', etiqueta: 'Teléfono', tipo: 'tel' },
  { nombre: 'ciudad', etiqueta: 'Ciudad' },
]

export default function Donantes() {
  const [donantes, setDonantes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [tipo, setTipo] = useState('Todos')
  const [mostrarForm, setMostrarForm] = useState(false)
  const [editando, setEditando] = useState(null)
  const { avisar } = useAvisos()

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await obtenerDonantes()
        setDonantes(data)
      } catch (e) {
        setError(e.message || 'No se pudieron cargar los donantes.')
      } finally {
        setCargando(false)
      }
    }
    fetchData()
  }, [])

  function cerrarForm() {
    setMostrarForm(false)
    setEditando(null)
  }

  function abrirEditar(d) {
    setEditando(d)
    setMostrarForm(true)
  }

  async function guardar(datos) {
    if (editando) {
      await actualizarDonante(editando.id, datos)
      setDonantes(await obtenerDonantes())
      avisar('Donante actualizado.')
    } else {
      const nuevo = await crearDonante(datos)
      setDonantes((anteriores) => [nuevo, ...anteriores])
      avisar(`Se registró a ${nuevo.nombre}.`)
    }
    cerrarForm()
  }

  const filas = donantes
    .filter((d) => tipo === 'Todos' || d.tipo === tipo)
    .map((d) => ({
      id: d.id,
      celdas: [
        celda(`${d.nombre} ${d.correo}`, <Persona nombre={d.nombre} detalle={d.correo} />),
        celda(d.tipo, <span className={`insignia sin-punto ${d.tipo === 'Empresa' ? 'info' : ''}`}>{d.tipo}</span>),
        d.telefono || '—',
        d.ciudad || '—',
        d.donaciones,
        <span className="acciones-fila">
          <Link to={`/admin/donantes/${d.id}`} className="boton-secundario chico">
            <Icono nombre="ver" />
          </Link>
          <button
            type="button"
            className="boton-icono"
            title="Editar"
            aria-label={`Editar a ${d.nombre}`}
            onClick={() => abrirEditar(d)}
          >
            <Icono nombre="editar" />
          </button>
        </span>,
      ],
    }))

  return (
    <>
      {error && (
        <p className="alerta error" role="alert">
          <Icono nombre="alerta" />
          {error}
        </p>
      )}
      <TablaVacia
        titulo="Donantes"
        descripcion="Personas y empresas que han donado o están registradas para hacerlo."
        columnas={['Donante', 'Tipo', 'Teléfono', 'Ciudad', 'Donaciones', 'Acciones']}
        columnasNumericas={[4]}
        mensajeVacio="Aún no hay donantes registrados."
        iconoVacio="donantes"
        textoAgregar="Agregar donante"
        permiteDescargar
        onDescargar={() => descargarExcel('/admin/exportar/donantes', 'donantes.xlsx')}
        cargando={cargando}
        filas={filas}
        onAgregar={() => setMostrarForm(true)}
        filtros={
          <select value={tipo} onChange={(e) => setTipo(e.target.value)} aria-label="Filtrar por tipo de donante">
            <option value="Todos">Todos los tipos</option>
            <option value="Particular">Particulares</option>
            <option value="Empresa">Empresas</option>
          </select>
        }
      />

      {mostrarForm && (
        <Modal titulo={editando ? 'Editar donante' : 'Agregar donante'} onCerrar={cerrarForm}>
          <Formulario
            campos={campos}
            valoresIniciales={editando ? { ...editando, tipo_persona: editando.tipo } : undefined}
            onGuardar={guardar}
            onCancelar={cerrarForm}
          />
        </Modal>
      )}
    </>
  )
}