// Una celda puede ser texto, un elemento, o { valor, contenido }:
// "contenido" es lo que se ve y "valor" el texto que usan el buscador y el filtro de fechas
export function celda(valor, contenido) {
  return { valor, contenido }
}

const esCeldaConValor = (c) => c !== null && typeof c === 'object' && 'contenido' in c

export const valorDe = (c) => (esCeldaConValor(c) ? c.valor : typeof c !== 'object' ? c : null)
export const contenidoDe = (c) => (esCeldaConValor(c) ? c.contenido : c)
