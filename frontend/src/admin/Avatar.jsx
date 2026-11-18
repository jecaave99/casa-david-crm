// Círculo con las iniciales. El color sale del nombre, así cada persona tiene siempre el mismo
function tonoDe(texto) {
  let suma = 0
  for (const letra of texto) suma = (suma * 31 + letra.charCodeAt(0)) % 360
  return suma
}

function iniciales(nombre) {
  const partes = nombre.trim().split(/\s+/).filter(Boolean)
  if (partes.length === 0) return '?'
  const letras = partes.length === 1 ? partes[0].slice(0, 2) : partes[0][0] + partes[partes.length - 1][0]
  return letras.toUpperCase()
}

export default function Avatar({ nombre = '' }) {
  return (
    <span className="avatar" style={{ '--tono': tonoDe(nombre) }} aria-hidden="true">
      {iniciales(nombre)}
    </span>
  )
}

// Avatar con el nombre y un dato debajo (correo, fecha...)
export function Persona({ nombre, detalle, children }) {
  return (
    <span className="persona">
      <Avatar nombre={nombre} />
      <span className="persona-datos">
        <strong>{nombre}{children}</strong>
        {detalle && <small>{detalle}</small>}
      </span>
    </span>
  )
}
