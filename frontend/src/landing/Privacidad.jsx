import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

export default function Privacidad() {
  const { t, i18n } = useTranslation()
  const navegar = useNavigate()

  const volver = () => {
    if (window.opener){
      window.close()
    } else {
      navegar('/donar')
    }
  }

  const secciones = t('privacidad.secciones', { returnObjects: true })

  const cambiarIdioma = (idioma) => {
    i18n.changeLanguage(idioma)
    try {
      localStorage.setItem('idioma', idioma)
    } catch {
      // sin almacenamiento disponible
    }
  }

  return (
    <main className="donar">
      <div className="donar-columna">
        <div className="donar-idiomas">
          <div className="segmentado" role="group" aria-label="Language / Idioma">
            {['en', 'es'].map((idioma) => (
              <button
                key={idioma}
                type="button"
                onClick={() => cambiarIdioma(idioma)}
                aria-pressed={i18n.language === idioma}
              >
                {idioma}
              </button>
            ))}
          </div>
        </div>

        <a href="https://casadavid.org" className="donar-logo">
          <img src="/logo.jpg" alt="Casa David Honduras" />
        </a>

        <article className="donar-tarjeta privacidad">
          <h1>{t('privacidad.titulo')}</h1>

          {Array.isArray(secciones) &&
            secciones.map((s, i) => (
              <section key={s.titulo} className="privacidad-seccion">
                <h2>
                  <span>{i + 1}</span>
                  {s.titulo}
                </h2>
                {s.texto && <p>{s.texto}</p>}
                {s.lista && (
                  <ul>
                    {s.lista.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

          <button type = "button" onClick={volver} className="boton verde privacidad-volver">
            {t('privacidad.volver')}
          </button>
        </article>
      </div>
    </main>
  )
}