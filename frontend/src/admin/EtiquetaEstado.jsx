const COLORES = {
  Pendiente: 'bg-amber-100 text-amber-800',
  Confirmada: 'bg-green-100 text-green-800',
  Rechazada: 'bg-red-100 text-red-800',
}

export default function EtiquetaEstado({ estado }) {
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${COLORES[estado] ?? ''}`}>
      {estado}
    </span>
  )
}