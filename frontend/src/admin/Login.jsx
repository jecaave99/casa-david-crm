import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { iniciarSesion } from './services/authService.js'
import Icono from './Icono.jsx'

// Logo en blanco y transparente a los lados de la tarjeta (en celular no se muestra)
function MarcaDeAgua({ lado }) {
  return (
    <img
      src="/logo.jpg"
      alt=""
      aria-hidden="true"
      style={{
        [lado]: 'calc(25vw - 96px)',
        width: 'min(420px, calc(35vw - 134px))',
      }}
      className={`pointer-events-none absolute top-1/2 hidden -translate-y-1/2 opacity-[0.08] mix-blend-screen [filter:grayscale(1)_invert(1)_brightness(4)] lg:block ${
        lado === 'left' ? '-translate-x-1/2' : 'translate-x-1/2'
      }`}
    />
  )
}

export default function Login() {
  const [verContrasena, setVerContrasena] = useState(false)

   // Estado para el correo electrónico, la contraseña, el error y el estado de carga
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)
  const navigate = useNavigate()
  
  async function handleSubmit(evento) {
  evento.preventDefault()
  setError('')
  setCargando(true)
  try {
    await iniciarSesion(correo, contrasena)
    navigate('/admin')
  } catch (err) {
    setError(
      err.status === 401 || err.status === 422
        ? 'Correo o contraseña incorrectos.'
        : 'No se pudo conectar con el servidor.'
    )
  } finally {
    setCargando(false)
  }
} // final handleSubmit
  
  return (
    <main className="acceso relative isolate flex min-h-screen flex-col overflow-hidden">
      <MarcaDeAgua lado="left" />
      <MarcaDeAgua lado="right" />

      <section className="relative z-10 flex flex-1 items-center justify-center px-4 py-12">
        <div className="acceso-tarjeta">
          <span className="acceso-logo"><img src="/logo.jpg" alt="Casa David Honduras" /></span>

          <h1>Bienvenido de nuevo</h1>
          <p>Ingresa tus datos para acceder al panel.</p>

          <form onSubmit={handleSubmit}>
            <div className="campo">
              <label htmlFor="correo">Correo electrónico</label>
              <span className="campo-con-icono">
                <Icono nombre="correo" />
                <input
                  id="correo"
                  type="email"
                  name="correo"
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  autoComplete="email"
                  placeholder="tu@correo.com"
                />
              </span>
            </div>

            <div className="campo">
              <label htmlFor="contrasena">Contraseña</label>
              <span className="campo-con-icono">
                <Icono nombre="candado" />
                <input
                  id="contrasena"
                  type={verContrasena ? 'text' : 'password'}
                  name="contrasena"
                  value={contrasena}
                  onChange={(e) => setContrasena(e.target.value)}
                  autoComplete="current-password"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  className="boton-icono"
                  onClick={() => setVerContrasena(!verContrasena)}
                  aria-label={verContrasena ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  title={verContrasena ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  <Icono nombre={verContrasena ? 'ocultar' : 'ver'} />
                </button>
              </span>
            </div>

            {error && (
              <p className="alerta error" role="alert">
                <Icono nombre="alerta" />
                {error}
              </p>
            )}

            <button type="submit" className="boton" disabled={cargando}>
              {cargando && <span className="girador" aria-hidden="true" />}
              {cargando ? 'Ingresando...' : 'Ingresar'}
              {!cargando && <Icono nombre="flecha" />}
            </button>
          </form>

          <p className="acceso-ayuda">¿Problemas para entrar? Escribe al administrador del sistema.</p>
        </div>
      </section>

      <p className="absolute inset-x-0 bottom-4 z-10 text-center text-sm text-white/75">
        <span className="hidden sm:inline">Más que hospedaje, ofrecemos esperanza · </span>© {new Date().getFullYear()} Casa David Honduras
      </p>
    </main>
  )
}
