import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { iniciarSesion } from './services/authService.js'

const estiloInput =
  'w-full rounded-xl border border-slate-300 bg-white py-3 pl-11 pr-3 text-base text-tinta outline-none transition placeholder:text-slate-400 focus:border-marca focus:ring-2 focus:ring-marca/30'

const puntos = [
  'Registra donantes y donaciones',
  'Da seguimiento a tus campañas',
  'Genera recibos en un clic',
]

// Íconos de línea (Heroicons, licencia MIT)
function Icono({ children, className = 'h-5 w-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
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
    <main className="flex min-h-screen bg-linear-to-br from-marca-oscuro via-marca to-logo font-marca text-tinta lg:bg-none">
      {/* Panel de marca: solo en pantallas grandes */}
      <section className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-linear-to-br from-marca-oscuro via-marca to-logo p-12 text-white lg:flex">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -left-20 top-1/3 h-56 w-56 rounded-full bg-menta/15" />
        <svg
          className="pointer-events-none absolute inset-x-0 bottom-0 h-48 w-full"
          viewBox="0 0 600 200"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 110 C150 50 320 170 600 80 L600 200 L0 200 Z" className="fill-menta/40" />
          <path d="M0 150 C200 95 360 195 600 125 L600 200 L0 200 Z" className="fill-white/15" />
        </svg>

        <p className="relative text-sm font-bold uppercase tracking-[0.2em] text-white/80">Casa David Honduras</p>

        <div className="relative max-w-lg">
          <p className="text-5xl font-extrabold italic leading-tight">Más que hospedaje, ofrecemos esperanza.</p>
          <p className="mt-4 text-lg text-white/85">
            Administra donantes, donaciones y campañas desde un solo lugar.
          </p>
          <ul className="mt-8 space-y-3">
            {puntos.map((punto) => (
              <li key={punto} className="flex items-center gap-3 font-medium">
                <Icono className="h-6 w-6 shrink-0 text-menta">
                  <path d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                </Icono>
                {punto}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-white/70">© {new Date().getFullYear()} Casa David Honduras</p>
      </section>

      {/* Formulario: tarjeta sobre el degradado en pantallas pequeñas, panel blanco en grandes */}
      <section className="flex flex-1 items-center justify-center px-4 py-10 lg:bg-white lg:px-12">
        <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl sm:p-8 lg:rounded-none lg:p-0 lg:shadow-none">
          <img src="/logo.jpg" alt="Casa David Honduras" className="mb-8 h-20 w-auto" />

          <h1 className="text-3xl font-extrabold italic text-marca">Bienvenido de nuevo</h1>
          <p className="mb-8 mt-1 text-slate-500">Ingresa tus datos para acceder al panel.</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">Correo electrónico</span>
              <span className="group relative block">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition group-focus-within:text-marca">
                  <Icono>
                    <path d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
                  </Icono>
                </span>
                <input
                  type="email"
                  name="correo"
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  autoComplete="email"
                  placeholder="tu@correo.com"
                  className={estiloInput}
                />
              </span>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">Contraseña</span>
              <span className="group relative block">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition group-focus-within:text-marca">
                  <Icono>
                    <path d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
                  </Icono>
                </span>
                <input
                  type={verContrasena ? 'text' : 'password'}
                  name="contrasena"
                  value={contrasena}
                  onChange={(e) => setContrasena(e.target.value)}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className={`${estiloInput} pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setVerContrasena(!verContrasena)}
                  aria-label={verContrasena ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-fondo hover:text-marca"
                >
                  {verContrasena ? (
                    <Icono>
                      <path d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
                    </Icono>
                  ) : (
                    <Icono>
                      <path d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                      <path d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                    </Icono>
                  )}
                </button>
              </span>
            </label>
             
             {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={cargando}
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-marca px-6 py-3 font-bold uppercase tracking-wide text-white shadow-lg shadow-marca/30 transition hover:bg-marca-oscuro"
            >
              Ingresar
              {cargando ? 'Ingresando...' : 'Ingresar'}
              <Icono className="h-5 w-5 transition group-hover:translate-x-0.5">
                <path d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
              </Icono>
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-500">
            ¿Problemas para entrar? Escribe al administrador del sistema.
          </p>
        </div>
      </section>
    </main>
  )
}
