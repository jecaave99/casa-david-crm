import TablaVacia from './TablaVacia.jsx'

export default function Recibos() {
  return (
    <TablaVacia
      titulo="Recibos"
      columnas={['Número', 'Fecha', 'Nombre o razón social', 'RTN / Identidad', 'Valor', 'Acciones']}      mensajeVacio="Aún no hay recibos generados."
      permiteDescargar
    />
  )
}
