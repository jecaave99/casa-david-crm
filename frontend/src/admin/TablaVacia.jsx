import { useState } from "react"

export default function TablaVacia({
  titulo,
  columnas,
  mensajeVacio,
  textoAgregar,
  permiteDescargar,
  filas = [],
  filtros = null,
  onAgregar ,
}) {
const [busqueda, setBusqueda] = useState('')

const textoBuscado = busqueda.trim().toLowerCase()

const filasFiltradas = filas.filter((fila) =>
  fila.celdas.some((celda) =>
    String(celda).toLowerCase().includes(textoBuscado)
  )
)
  return (
    <section>
      <div className="encabezado">
        <h1>{titulo}</h1>
        <div className="acciones">
          {permiteDescargar && (
            <button type="button" className="boton-secundario">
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
    </section>
  )
}