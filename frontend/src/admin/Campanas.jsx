import { useState, useEffect } from 'react'
import Modal from './Modal.jsx'
import Formulario from './Formulario.jsx'
import Icono from './Icono.jsx'
import { useAvisos } from './avisos.js'
import { obtenerCampanas, crearCampana, actualizarCampana, eliminarCampana } from './services/campanasService.js'
import { formatoLempiras } from './utils/formato.js'
import { descargarExcel } from './services/exportService.js'

const campos = [
  { nombre: 'nombre', etiqueta: 'Nombre', requerido: true },
  { nombre: 'utm_source', etiqueta: 'Fuente (utm_source)', requerido: true },
  { nombre: 'utm_medium', etiqueta: 'Medio (utm_medium)', requerido: true },
  { nombre: 'utm_campaign', etiqueta: 'Código de Campaña (utm_campaign)', requerido: true },
  { nombre: 'activa', etiqueta: 'Campaña activa', tipo: 'checkbox' },
]

export default function Campanas() {
  const [campanas, setCampanas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [mostrarForm, setMostrarForm] = useState(false)
  const [editando, setEditando] = useState(null) // campaña que se está editando
  const { avisar, confirmar } = useAvisos()

  useEffect(() => {
    obtenerCampanas()
      .then(setCampanas)
      .catch(() => setError('No se pudieron cargar las campañas.'))
      .finally(() => setCargando(false))
  }, [])

  function cerrarForm() {
    setMostrarForm(false)
    setEditando(null)
  }

  function abrirEditar(c) {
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
    avisar(editando ? 'Campaña actualizada.' : `Se creó la campaña ${datos.nombre}.`)
    cerrarForm()
  }

  // Pide confirmación y elimina. Si la campaña ya tiene donaciones, el backend
  // responde con un mensaje pidiendo desactivarla, y aquí se muestra como aviso.
  async function eliminar(c) {
    const aceptado = await confirmar({
      titulo: 'Eliminar campaña',
      mensaje: `¿Eliminar "${c.nombre}"? Esta acción no se puede deshacer.`,
      textoConfirmar: 'Eliminar',
      peligro: true,
    })
    if (!aceptado) return
    try {
      await eliminarCampana(c.id)
      setCampanas((anteriores) => anteriores.filter((x) => x.id !== c.id))
      avisar('Campaña eliminada.')
    } catch (e) {
      avisar(e.message, 'error')
    }
  }

  // Arma el enlace de donación con los tres datos de la campaña
  function armarEnlace(c) {
    const p = new URLSearchParams()
    if (c.fuente) p.set('utm_source', c.fuente)
    if (c.medio) p.set('utm_medium', c.medio)
    p.set('utm_campaign', c.codigo)
    return `https://donar.casadavid.org/donar?${p.toString()}`
  }

  // Copia el enlace al portapapeles
  async function copiarEnlace(c) {
    try {
      await navigator.clipboard.writeText(armarEnlace(c))
      avisar('Enlace copiado.')
    } catch {
      avisar('No se pudo copiar el enlace.', 'error')
    }
  }

  const texto = busqueda.trim().toLowerCase()
  const visibles = campanas.filter((c) =>
    [c.nombre, c.fuente, c.medio, c.codigo].some((v) => String(v ?? '').toLowerCase().includes(texto))
  )

  return (
    <section>
      <div className="encabezado">
        <div>
          <h1>Campañas</h1>
          <p className="descripcion">Cada campaña identifica de qué enlace llegan las donaciones.</p>
        </div>
        <div className="acciones">
          <button type="button" className="boton-secundario" onClick={() => descargarExcel('/admin/exportar/campanas', 'campanas.xlsx')}>
            <Icono nombre="descargar" />
            Descargar Excel
          </button>
          <button type="button" className="boton" onClick={() => setMostrarForm(true)}>
            <Icono nombre="mas" />
            Agregar campaña
          </button>
        </div>
      </div>

      {error && (
        <p className="alerta error" role="alert">
          <Icono nombre="alerta" />
          {error}
        </p>
      )}

      <div className="barra">
        <label className="buscador">
          <span className="solo-lectores">Buscar en campañas</span>
          <Icono nombre="buscar" />
          <input type="search" placeholder="Buscar..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        </label>
      </div>

      {cargando ? (
        <div className="rejilla-campanas" aria-hidden="true">
          {[0, 1, 2].map((n) => (
            <div key={n} className="panel campana">
              <span className="esqueleto" style={{ width: 180, height: 16 }} />
              <span className="esqueleto" style={{ width: 220 }} />
              <span className="esqueleto" style={{ height: 44 }} />
              <span className="esqueleto" style={{ height: 6 }} />
            </div>
          ))}
        </div>
      ) : visibles.length === 0 ? (
        <div className="panel">
          <div className="estado-vacio">
            <Icono nombre={campanas.length === 0 ? 'campanas' : 'buscar'} tamano={28} />
            {campanas.length === 0 ? (
              <>
                <strong>Aún no hay campañas creadas.</strong>
                <p>Crea una campaña para saber de qué enlace llega cada donación.</p>
                <button type="button" className="boton-secundario" onClick={() => setMostrarForm(true)}>
                  <Icono nombre="mas" />
                  Agregar campaña
                </button>
              </>
            ) : (
              <>
                <strong>No se encontraron resultados.</strong>
                <p>Prueba con otra búsqueda.</p>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="rejilla-campanas">
          {visibles.map((c) => {
            const avance = c.donaciones > 0 ? (c.confirmadas / c.donaciones) * 100 : 0
            return (
              <article key={c.id} className="panel campana">
                <div className="campana-cabecera">
                  <h2>{c.nombre}</h2>
                  <span className="acciones-fila">
                    <span className={`insignia ${c.activa ? 'exito' : ''}`}>{c.activa ? 'Activa' : 'Inactiva'}</span>
                    <button type="button" className="boton-icono" title="Editar" aria-label={`Editar ${c.nombre}`} onClick={() => abrirEditar(c)}>
                      <Icono nombre="editar" />
                    </button>
                    <button type="button" className="boton-icono peligro" title="Eliminar" aria-label={`Eliminar ${c.nombre}`} onClick={() => eliminar(c)}>
                      <Icono nombre="eliminar" />
                    </button>
                  </span>
                </div>
                <div className="campana-utm">
                  {c.fuente && <span className="insignia sin-punto" title="Fuente (utm_source)">{c.fuente}</span>}
                  {c.medio && <span className="insignia sin-punto" title="Medio (utm_medium)">{c.medio}</span>}
                  {c.codigo && <span className="insignia sin-punto info" title="Código (utm_campaign)">{c.codigo}</span>}
                </div>
                <button type="button" className="boton-secundario" onClick={() => copiarEnlace(c)}>
                  Copiar enlace
                </button>
                <dl className="campana-cifras">
                  <div>
                    <dt>Total recibido</dt>
                    <dd>{formatoLempiras(c.total)}</dd>
                  </div>
                  <div>
                    <dt>Donaciones</dt>
                    <dd>{c.donaciones}</dd>
                  </div>
                </dl>
                <div>
                  <div className="progreso" role="img" aria-label={`${c.confirmadas} de ${c.donaciones} donaciones confirmadas`}>
                    <div style={{ width: `${avance}%` }} />
                  </div>
                  <div className="progreso-texto">
                    <span>{c.confirmadas} de {c.donaciones} confirmadas</span>
                    <span>{Math.round(avance)}%</span>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {!cargando && campanas.length > 0 && (
        <div className="tabla-pie">
          <span>{visibles.length} de {campanas.length} campañas</span>
        </div>
      )}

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
                    activa: editando.activa,
                  }
                : undefined
            }
            onGuardar={guardar}
            onCancelar={cerrarForm}
          />
        </Modal>
      )}
    </section>
  )
}