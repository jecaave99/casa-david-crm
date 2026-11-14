import { useState } from "react"

export default function TablaVacia({
  titulo,
  columnas,
  mensajeVacio,
  textoAgregar,
  permiteDescargar,
  filas = [],
  filtros = null,
  columnaFecha = null,
  onAgregar ,
  onDescargar = null,
}) {
  const [busqueda, setBusqueda] = useState('')
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [rango, setRango] = useState({ desde: '', hasta: '' })

  const textoBuscado = busqueda.trim().toLowerCase()

  const filasFiltradas = filas.filter((fila) => {
    const coincideTexto = fila.celdas.some((celda) => typeof celda !== 'object' &&
      String(celda).toLowerCase().includes(textoBuscado)
    )
    const fecha = columnaFecha === null ? '' : String(fila.celdas[columnaFecha])
    const dentroDelRango =
      (!rango.desde || fecha >= rango.desde) && (!rango.hasta || fecha <= rango.hasta)
    return coincideTexto && dentroDelRango
  })

  return (
    <section>
      <div className="encabezado">
        <h1>{titulo}</h1>
        <div className="acciones">
          {permiteDescargar && (
            <button type="button" className="boton-secundario" onClick={() => onDescargar && onDescargar(rango)}>
              Descargar
            </button>
          )}
          {textoAgregar && (
            <button type="button" className="boton" onClick={onAgregar}>
              + {textoAgregar}
            </button>
          )}
        </div>
      </div>

      <div className="barra">
        <input type="search" className="buscador" placeholder="Buscar..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        {filtros}
        {columnaFecha !== null && (
          <>
            <input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} aria-label="Desde" />
            <input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} aria-label="Hasta" />
            <button type="button" className="boton" onClick={() => setRango({ desde, hasta })}>
              Aplicar
            </button>
            <button
              type="button"
              className="boton-secundario"
              onClick={() => {
                setDesde('')
                setHasta('')
                setRango({ desde: '', hasta: '' })
              }}
            >
              Limpiar
            </button>
          </>
        )}
      </div>
      <div className="tabla-contenedor">
        <table>
          <thead>
            <tr>
              {columnas.map((columna) => (
                <th key={columna}>{columna}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filasFiltradas.length === 0 ? (
              <tr>
                <td colSpan={columnas.length} className="vacio">
                  {filas.length === 0 ? mensajeVacio : 'No se encontraron resultados.'}
                </td>
              </tr>
            ) : (
              filasFiltradas.map((fila) => (
                <tr key={fila.id}>
                  {fila.celdas.map((celda, i) => (
                    <td key={i}>{celda}</td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <p className="contador">
        Mostrando {filasFiltradas.length} de {filas.length}
      </p>
    </section>
  )
}