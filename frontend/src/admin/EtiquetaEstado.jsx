const COLORES = {
  Pendiente: 'aviso',
  Confirmada: 'exito',
  Rechazada: 'peligro',
}

export default function EtiquetaEstado({ estado }) {
  return <span className={`insignia ${COLORES[estado] ?? ''}`}>{estado}</span>
}
