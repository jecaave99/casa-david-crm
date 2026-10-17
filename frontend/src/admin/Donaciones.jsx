import TablaVacia from './TablaVacia.jsx'

export default function Donaciones() {
  return (
    <TablaVacia
      titulo="Donaciones"
      columnas={['Donante', 'Monto', 'Moneda', 'Frecuencia', 'Método', 'Estado', 'Fecha', 'Acciones']}
      mensajeVacio="Aún no hay donaciones registradas."
      textoAgregar="Agregar donación"
      permiteDescargar
    />
  )
}
