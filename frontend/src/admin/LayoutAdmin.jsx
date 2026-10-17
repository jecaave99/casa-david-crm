import { NavLink, Outlet } from 'react-router-dom'

const secciones = [
  { ruta: '/admin', texto: 'Resumen', exacta: true },
  { ruta: '/admin/donantes', texto: 'Donantes' },
  { ruta: '/admin/donaciones', texto: 'Donaciones' },
  { ruta: '/admin/campanas', texto: 'Campañas' },
  { ruta: '/admin/recibos', texto: 'Recibos' },
  { ruta: '/admin/usuarios', texto: 'Usuarios' },
]

export default function LayoutAdmin() {
  return (
    <div className="admin">
      <aside className="menu">
        <h2>Casa David</h2>
        <nav>
          {secciones.map((seccion) => (
            <NavLink key={seccion.ruta} to={seccion.ruta} end={seccion.exacta}>
              {seccion.texto}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="contenido">
        <Outlet />
      </main>
    </div>
  )
}
