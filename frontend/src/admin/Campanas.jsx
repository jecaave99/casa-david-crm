import TablaVacia from './TablaVacia.jsx'

export default function Campanas() {
  return (
    <TablaVacia
      titulo="Campañas"
      columnas={['Nombre', 'Fuente', 'Medio', 'Campaña', 'Activa', 'Acciones']}
      mensajeVacio="Aún no hay campañas creadas."
      textoAgregar="Agregar campaña"
      permiteDescargar
    />
  )
}
