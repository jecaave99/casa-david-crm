import { NavLink, Outlet } from 'react-router-dom'
import { useNavigate } from 'react-router-dom'
import { cerrarSesion, esAdmin } from './services/authService.js'

const secciones = [
  { ruta: '/admin', texto: 'Resumen', exacta: true },
  { ruta: '/admin/donantes', texto: 'Donantes' },
  { ruta: '/admin/donaciones', texto: 'Donaciones' },
  { ruta: '/admin/campanas', texto: 'Campañas' },
  { ruta: '/admin/metodos-pago', texto: 'Métodos de pago', soloAdmin: true },
  { ruta: '/admin/recibos', texto: 'Recibos' },
  { ruta: '/admin/usuarios', texto: 'Usuarios', soloAdmin: true },
]

export default function LayoutAdmin() {

  const navigate = useNavigate()
  const visibles = secciones.filter((s) => !s.soloAdmin || esAdmin())

  async function handleCerrarSesion() {
  await cerrarSesion()
  navigate('/admin/login', { replace: true })
}
  return (
    <div className="admin">
      <aside className="menu">
        <img src="/logo.jpg" alt="Casa David Honduras" className="menu-logo" />
        <h2>Panel de administración</h2>
        <nav>
          {visibles.map((seccion) => (
            <NavLink key={seccion.ruta} to={seccion.ruta} end={seccion.exacta}>
              {seccion.texto}
            </NavLink>
          ))}
        </nav>
        <div className="menu-pie">
          <NavLink to="/admin/login" onClick={handleCerrarSesion}>Cerrar sesión</NavLink>
        </div>
      </aside>
      <main className="contenido">
        <Outlet />
      </main>
    </div>
  )
}
