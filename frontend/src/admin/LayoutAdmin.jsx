import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { cerrarSesion, esAdmin, usuarioActual } from './services/authService.js'
import Avisos from './Avisos.jsx'
import Avatar from './Avatar.jsx'
import Icono from './Icono.jsx'
import SelectorTema from './SelectorTema.jsx'

const grupos = [
  {
    titulo: 'General',
    secciones: [{ ruta: '/admin', texto: 'Resumen', icono: 'resumen', exacta: true }],
  },
  {
    titulo: 'Gestión',
    secciones: [
      { ruta: '/admin/donantes', texto: 'Donantes', icono: 'donantes' },
      { ruta: '/admin/donaciones', texto: 'Donaciones', icono: 'donaciones' },
      { ruta: '/admin/campanas', texto: 'Campañas', icono: 'campanas' },
      { ruta: '/admin/metodos-pago', texto: 'Métodos de pago', icono: 'tarjeta', soloAdmin: true },
      { ruta: '/admin/recibos', texto: 'Recibos', icono: 'recibos' },
    ],
  },
  {
    titulo: 'Administración',
    secciones: [
      { ruta: '/admin/usuarios', texto: 'Usuarios', icono: 'usuarios', soloAdmin: true },
      { ruta: '/admin/fundacion', texto: 'Datos de la fundación', icono: 'fundacion', soloAdmin: true },
    ],
  },
]

function menuContraidoGuardado() {
  try {
    return localStorage.getItem('menu-contraido') === '1'
  } catch {
    return false
  }
}

export default function LayoutAdmin() {
  const navigate = useNavigate()
  const usuario = usuarioActual()
  const [contraido, setContraido] = useState(menuContraidoGuardado)
  const [cajonAbierto, setCajonAbierto] = useState(false)
  const [menuUsuario, setMenuUsuario] = useState(false)
  const pie = useRef(null)

  const visibles = grupos
    .map((g) => ({ ...g, secciones: g.secciones.filter((s) => !s.soloAdmin || esAdmin()) }))
    .filter((g) => g.secciones.length > 0)

  // El menú de usuario se cierra con Escape o al hacer clic fuera
  useEffect(() => {
    if (!menuUsuario) return
    function alHacerClic(e) {
      if (pie.current && !pie.current.contains(e.target)) setMenuUsuario(false)
    }
    function alPresionar(e) {
      if (e.key === 'Escape') setMenuUsuario(false)
    }
    document.addEventListener('mousedown', alHacerClic)
    document.addEventListener('keydown', alPresionar)
    return () => {
      document.removeEventListener('mousedown', alHacerClic)
      document.removeEventListener('keydown', alPresionar)
    }
  }, [menuUsuario])

  function alternarMenu() {
    setContraido((actual) => {
      try {
        localStorage.setItem('menu-contraido', actual ? '0' : '1')
      } catch {
        // Sin almacenamiento la preferencia solo dura esta sesión
      }
      return !actual
    })
  }

  async function handleCerrarSesion() {
    await cerrarSesion()
    navigate('/admin/login', { replace: true })
  }

  const rolTexto = usuario?.rol === 'admin' ? 'Administrador' : 'Marketing'

  return (
    <div className="admin" data-menu={contraido ? 'contraido' : 'abierto'} data-cajon={cajonAbierto ? 'abierto' : 'cerrado'}>
      <Avisos>
        <header className="barra-movil">
          <button type="button" className="boton-icono" aria-label="Abrir menú" aria-expanded={cajonAbierto} onClick={() => setCajonAbierto(true)}>
            <Icono nombre="menu" tamano={20} />
          </button>
          <span className="menu-logo"><img src="/logo.jpg" alt="" /></span>
          <strong>Casa David</strong>
        </header>

        <aside className="menu" aria-label="Menú principal">
          <div className="menu-marca">
            <span className="menu-logo"><img src="/logo.jpg" alt="Casa David Honduras" /></span>
            <div className="menu-nombre">
              <strong>Casa David</strong>
              <small>CRM de donaciones</small>
            </div>
            <button
              type="button"
              className="boton-icono menu-plegar"
              aria-label={contraido ? 'Expandir menú' : 'Contraer menú'}
              title={contraido ? 'Expandir menú' : 'Contraer menú'}
              onClick={alternarMenu}
            >
              <Icono nombre="panel" />
            </button>
          </div>

          <nav>
            {visibles.map((grupo) => (
              <div key={grupo.titulo} className="menu-grupo">
                <p className="menu-titulo">{grupo.titulo}</p>
                {grupo.secciones.map((seccion) => (
                  <NavLink
                    key={seccion.ruta}
                    to={seccion.ruta}
                    end={seccion.exacta}
                    className="menu-enlace"
                    title={contraido ? seccion.texto : undefined}
                    aria-label={seccion.texto}
                    onClick={() => setCajonAbierto(false)}
                  >
                    <Icono nombre={seccion.icono} tamano={18} />
                    <span>{seccion.texto}</span>
                  </NavLink>
                ))}
              </div>
            ))}
          </nav>

          <div className="menu-pie" ref={pie}>
            {menuUsuario && (
              <div className="menu-flotante">
                {usuario && (
                  <div className="menu-flotante-usuario">
                    <strong>{usuario.name}</strong>
                    <small>{usuario.email}</small>
                    <span className={`insignia sin-punto ${usuario.rol === 'admin' ? 'info' : 'exito'}`}>{rolTexto}</span>
                  </div>
                )}
                <p className="menu-flotante-etiqueta">Tema</p>
                <SelectorTema />
                <button type="button" className="menu-accion" onClick={handleCerrarSesion}>
                  <Icono nombre="salir" />
                  Cerrar sesión
                </button>
              </div>
            )}
            <button
              type="button"
              className="menu-usuario"
              aria-expanded={menuUsuario}
              aria-haspopup="true"
              aria-label="Cuenta, tema y cerrar sesión"
              title={contraido ? 'Cuenta, tema y cerrar sesión' : undefined}
              onClick={() => setMenuUsuario((abierto) => !abierto)}
            >
              <Avatar nombre={usuario?.name ?? ''} />
              <span className="menu-usuario-datos">
                <strong>{usuario?.name ?? 'Cuenta'}</strong>
                <small>{usuario ? rolTexto : 'Tema y sesión'}</small>
              </span>
              <Icono nombre="selector" />
            </button>
          </div>
        </aside>
        <button type="button" className="menu-velo" aria-label="Cerrar menú" onClick={() => setCajonAbierto(false)} />

        <main className="contenido">
          <Outlet />
        </main>
      </Avisos>
    </div>
  )
}
