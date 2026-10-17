export default function Login() {
  return (
    <main className="landing">
      <h1>Casa David</h1>
      <p>Ingresa al panel de administración</p>
      <form onSubmit={(evento) => evento.preventDefault()}>
        <label className="campo">
          <span>Correo electrónico</span>
          <input type="email" name="correo" />
        </label>
        <label className="campo">
          <span>Contraseña</span>
          <input type="password" name="contrasena" />
        </label>
        <div className="botones">
          <button type="submit" className="boton">
            Ingresar
          </button>
        </div>
      </form>
    </main>
  )
}
