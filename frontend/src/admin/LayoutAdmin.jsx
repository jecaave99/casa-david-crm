import { NavLink, Outlet } from 'react-router-dom'
import { useNavigate } from 'react-router-dom'
import { cerrarSesion, esAdmin, usuarioActual } from './services/authService.js'

const secciones = [
  { ruta: '/admin', texto: 'Resumen', exacta: true },
  { ruta: '/admin/donantes', texto: 'Donantes' },
  { ruta: '/admin/donaciones', texto: 'Donaciones' },
  { ruta: '/admin/campanas', texto: 'Campañas' },
  { ruta: '/admin/metodos-pago', texto: 'Métodos de pago', soloAdmin: true },
  { ruta: '/admin/recibos', texto: 'Recibos' },
  { ruta: '/admin/usuarios', texto: 'Usuarios', soloAdmin: true },
  { ruta: '/admin/fundacion', texto: 'Datos de la fundación', soloAdmin: true },
]

export default function LayoutAdmin() {

  const navigate = useNavigate()
  const usuario = usuarioActual()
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
          {usuario && (
            <div className="menu-usuario">
              <span className="avatar">{usuario.name?.charAt(0).toUpperCase()}</span>
              <div className="menu-usuario-datos">
                <strong>{usuario.name}</strong>
                <small>{usuario.email}</small>
                <span className={`etiqueta-rol rol-${usuario.rol}`}>
                  {usuario.rol === 'admin' ? 'Administrador' : 'Marketing'}
                </span>
              </div>
            </div>
          )}
          <NavLink to="/admin/login" className="cerrar-sesion" onClick={handleCerrarSesion}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <path d="M16 17l5-5-5-5" />
              <path d="M21 12H9" />
            </svg>
            Cerrar sesión
          </NavLink>
        </div>
      </aside>
      <main className="contenido">
        <Outlet />
      </main>
    </div>
  )
}
