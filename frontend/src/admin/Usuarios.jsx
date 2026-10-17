import TablaVacia from './TablaVacia.jsx'

export default function Usuarios() {
  return (
    <TablaVacia
      titulo="Usuarios"
      columnas={['Nombre', 'Correo', 'Rol', 'Acciones']}
      mensajeVacio="Aún no hay usuarios registrados."
      textoAgregar="Agregar usuario"
    />
  )
}
