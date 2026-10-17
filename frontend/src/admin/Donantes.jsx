import TablaVacia from './TablaVacia.jsx'

export default function Donantes() {
  return (
    <TablaVacia
      titulo="Donantes"
      columnas={['Nombre', 'Tipo', 'Correo', 'Teléfono', 'País', 'Acciones']}
      mensajeVacio="Aún no hay donantes registrados."
      textoAgregar="Agregar donante"
      permiteDescargar
    />
  )
}
