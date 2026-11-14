export function formatoLempiras(monto) {
  const numero = Number(monto) || 0
  return `L ${numero.toLocaleString('es-HN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}