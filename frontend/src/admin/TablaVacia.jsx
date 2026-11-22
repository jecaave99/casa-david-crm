import { useState, useEffect } from 'react'
import Icono from './Icono.jsx'
import { contenidoDe, valorDe } from './utils/celdas.js'

const POR_PAGINA = 10

export default function TablaVacia({
  titulo,
  descripcion = null,
  columnas,
  mensajeVacio,
  textoAgregar,
  permiteDescargar,
  filas = [],
  filtros = null,
  pestanas = null,
  columnaFecha = null,
  columnasNumericas = [],
  iconoVacio = 'bandeja',
  cargando = false,
  onAgregar,
  onDescargar = null,
}) {
  const [busqueda, setBusqueda] = useState('')
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [rango, setRango] = useState({ desde: '', hasta: '' })
  const [pagina, setPagina] = useState(1)

  const textoBuscado = busqueda.trim().toLowerCase()

  const filasFiltradas = filas.filter((fila) => {
    const coincideTexto = fila.celdas.some((c) => {
      const valor = valorDe(c)
      return valor !== null && valor !== undefined && String(valor).toLowerCase().includes(textoBuscado)
    })
    const fecha = columnaFecha === null ? '' : String(valorDe(fila.celdas[columnaFecha]))
    const dentroDelRango =
      (!rango.desde || fecha >= rango.desde) && (!rango.hasta || fecha <= rango.hasta)
    return coincideTexto && dentroDelRango
  })
   useEffect(() => {
  setPagina(1)
  }, [filas.length, filasFiltradas.length]) //Resetear la página actual a 1 si cambian las filas o las filas filtradas

  // Paginación: los datos ya están cargados, solo se muestran de 10 en 10
  const totalPaginas = Math.max(1, Math.ceil(filasFiltradas.length / POR_PAGINA))
  const paginaActual = Math.min(pagina, totalPaginas)
  const inicio = (paginaActual - 1) * POR_PAGINA
  const filasVisibles = filasFiltradas.slice(inicio, inicio + POR_PAGINA)

  const ultima = columnas.length - 1
  const tieneAcciones = columnas[ultima] === 'Acciones'
  const claseColumna = (i) =>
    columnasNumericas.includes(i) ? 'num' : tieneAcciones && i === ultima ? 'acciones-col' : undefined


  return (
    <section>
      <div className="encabezado">
        <div>
          <h1>{titulo}</h1>
          {descripcion && <p className="descripcion">{descripcion}</p>}
        </div>
        <div className="acciones">
          {permiteDescargar && (
            <button type="button" className="boton-secundario" onClick={() => onDescargar && onDescargar(rango)}>
              <Icono nombre="descargar" />
              Descargar
            </button>
          )}
          {textoAgregar && (
            <button type="button" className="boton" onClick={onAgregar}>
              <Icono nombre="mas" />
              {textoAgregar}
            </button>
          )}
        </div>
      </div>

      {pestanas}

      <div className="barra">
        <label className="buscador">
          <span className="solo-lectores">Buscar en {titulo.toLowerCase()}</span>
          <Icono nombre="buscar" />
          <input
            type="search"
            placeholder="Buscar..."
            value={busqueda}
            onChange={(e) => {
              setBusqueda(e.target.value)
              setPagina(1)
            }}
          />
        </label>
        {filtros}
        {columnaFecha !== null && (
          <div className="rango">
            <input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} aria-label="Desde" title="Desde" />
            <input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} aria-label="Hasta" title="Hasta" />
            <button
              type="button"
              className="boton-secundario"
              onClick={() => {
                setRango({ desde, hasta })
                setPagina(1)
              }}
            >
              Aplicar
            </button>
            {(desde || hasta || rango.desde || rango.hasta) && (
              <button
                type="button"
                className="boton-secundario"
                onClick={() => {
                  setDesde('')
                  setHasta('')
                  setRango({ desde: '', hasta: '' })
                  setPagina(1)
                }}
              >
                Limpiar
              </button>
            )}
          </div>
        )}
      </div>

      <div className="tabla-contenedor">
        <table>
          <thead>
            <tr>
              {columnas.map((columna, i) => (
                <th key={columna} className={claseColumna(i)}>{columna}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {cargando ? (
              [0, 1, 2, 3, 4].map((n) => (
                <tr key={n} aria-hidden="true">
                  {columnas.map((columna, i) => (
                    <td key={columna} className={claseColumna(i)}>
                      <span className="esqueleto" style={{ width: i === 0 ? 160 : 80, marginLeft: claseColumna(i) ? 'auto' : 0 }} />
                    </td>
                  ))}
                </tr>
              ))
            ) : filasVisibles.length === 0 ? (
              <tr className="sin-hover">
                <td colSpan={columnas.length}>
                  <div className="estado-vacio">
                    <Icono nombre={filas.length === 0 ? iconoVacio : 'buscar'} tamano={28} />
                    {filas.length === 0 ? (
                      <>
                        <strong>{mensajeVacio}</strong>
                        {textoAgregar && (
                          <>
                            <p>Cuando registres el primero aparecerá en esta lista.</p>
                            <button type="button" className="boton-secundario" onClick={onAgregar}>
                              <Icono nombre="mas" />
                              {textoAgregar}
                            </button>
                          </>
                        )}
                      </>
                    ) : (
                      <>
                        <strong>No se encontraron resultados.</strong>
                        <p>Prueba con otra búsqueda o cambia los filtros.</p>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              filasVisibles.map((fila) => (
                <tr key={fila.id}>
                  {fila.celdas.map((c, i) => (
                    <td key={i} className={claseColumna(i)} data-etiqueta={columnas[i]}>{contenidoDe(c)}</td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {cargando && <p className="solo-lectores" role="status">Cargando {titulo.toLowerCase()}...</p>}

      {!cargando && (
        <div className="tabla-pie">
          <span>
            {filasFiltradas.length === 0
              ? `0 de ${filas.length}`
              : `${inicio + 1}–${inicio + filasVisibles.length} de ${filasFiltradas.length}`}
            {filasFiltradas.length !== filas.length && filasFiltradas.length > 0 && ` (${filas.length} en total)`}
          </span>
          {totalPaginas > 1 && (
            <nav className="paginacion" aria-label="Paginación">
              <button type="button" className="boton-icono" aria-label="Página anterior" title="Página anterior" disabled={paginaActual === 1} onClick={() => setPagina(paginaActual - 1)}>
                <Icono nombre="izquierda" />
              </button>
              <span>Página {paginaActual} de {totalPaginas}</span>
              <button type="button" className="boton-icono" aria-label="Página siguiente" title="Página siguiente" disabled={paginaActual === totalPaginas} onClick={() => setPagina(paginaActual + 1)}>
                <Icono nombre="derecha" /> 
              </button>
            </nav>
          )}
        </div>
      )}
    </section>
    
  )
}
