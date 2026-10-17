const tarjetas = [
  'Total donado',
  'Donantes',
  'Donaciones del mes',
  'Pendientes por confirmar',
]

export default function Resumen() {
  return (
    <section>
      <h1>Resumen</h1>
      <div className="tarjetas">
        {tarjetas.map((texto) => (
          <div key={texto} className="tarjeta">
            <span>{texto}</span>
            <strong>—</strong>
          </div>
        ))}
      </div>
      <div className="recuadro">Aquí irán las gráficas de donaciones.</div>
    </section>
  )
}
