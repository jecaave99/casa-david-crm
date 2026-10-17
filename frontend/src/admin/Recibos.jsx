import TablaVacia from './TablaVacia.jsx'

export default function Recibos() {
  return (
    <TablaVacia
      titulo="Recibos"
      columnas={['Número', 'Donante', 'Monto', 'Fecha', 'Acciones']}
      mensajeVacio="Aún no hay recibos generados."
      permiteDescargar
    />
  )
}
