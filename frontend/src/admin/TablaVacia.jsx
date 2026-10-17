export default function TablaVacia({
  titulo,
  columnas,
  mensajeVacio,
  textoAgregar,
  permiteDescargar,
}) {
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
            <button type="button" className="boton">
              {textoAgregar}
            </button>
          )}
        </div>
      </div>

      <input type="search" className="buscador" placeholder="Buscar..." />

      <table>
        <thead>
          <tr>
            {columnas.map((columna) => (
              <th key={columna}>{columna}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td colSpan={columnas.length} className="vacio">
              {mensajeVacio}
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  )
}
