import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

export default function Privacidad() {
  const { t } = useTranslation()
  const secciones = t('privacidad.secciones', { returnObjects: true })

  return (
    <main style={{ maxWidth: 760, margin: '0 auto', padding: '32px 20px' }}>
      <Link to="/donar">{t('privacidad.volver')}</Link>
      <h1 style={{ marginTop: 16 }}>{t('privacidad.titulo')}</h1>
      <p><small>{t('privacidad.actualizado')}</small></p>

      {Array.isArray(secciones) &&
        secciones.map((s) => (
          <section key={s.titulo} style={{ marginTop: 24 }}>
            <h2>{s.titulo}</h2>
            {s.texto && <p>{s.texto}</p>}
            {s.lista && (
              <ul style={{ paddingLeft: 20 }}>
                {s.lista.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
    </main>
  )
}