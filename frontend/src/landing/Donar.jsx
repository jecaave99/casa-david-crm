import { useState } from 'react'
import { useTranslation } from 'react-i18next'

function Campo({ etiqueta, nombre, tipo = 'text' }) {
  return (
    <label className="campo">
      <span>{etiqueta}</span>
      <input type={tipo} name={nombre} />
    </label>
  )
}

export default function Donar() {
  const { t, i18n } = useTranslation()
  const [paso, setPaso] = useState(1)
  const [enviado, setEnviado] = useState(false)

  const cambiarIdioma = (idioma) => {
    i18n.changeLanguage(idioma)
    try {
      localStorage.setItem('idioma', idioma)
    } catch {
      // sin almacenamiento disponible
    }
  }

  const alEnviar = (evento) => {
    evento.preventDefault()
    if (paso < 3) {
      setPaso(paso + 1)
    } else {
      setEnviado(true)
    }
  }

  if (enviado) {
    return (
      <main className="landing">
        <h1>{t('thanks')}</h1>
        <p>{t('thanksText')}</p>
      </main>
    )
  }

  return (
    <main className="landing">
      <div className="idiomas">
        <button
          type="button"
          className={i18n.language === 'en' ? 'activo' : ''}
          onClick={() => cambiarIdioma('en')}
        >
          EN
        </button>
        <button
          type="button"
          className={i18n.language === 'es' ? 'activo' : ''}
          onClick={() => cambiarIdioma('es')}
        >
          ES
        </button>
      </div>

      <h1>{t('title')}</h1>
      <p>{t('subtitle')}</p>
      <p className="pasos">
        {paso} / 3 · {t('step' + paso)}
      </p>

      <form onSubmit={alEnviar}>
        {paso === 1 && (
          <>
            <label className="campo">
              <span>{t('personType')}</span>
              <select name="tipo_persona">
                <option value="particular">{t('individual')}</option>
                <option value="empresa">{t('company')}</option>
              </select>
            </label>
            <Campo etiqueta={t('name')} nombre="nombre" />
            <label className="campo">
              <span>{t('documentType')}</span>
              <select name="tipo_documento">
                <option value="identidad">{t('docId')}</option>
                <option value="rtn">{t('docTax')}</option>
                <option value="pasaporte">{t('docPassport')}</option>
                <option value="otro">{t('docOther')}</option>
              </select>
            </label>
            <Campo etiqueta={t('documentNumber')} nombre="numero_documento" />
            <Campo etiqueta={t('email')} nombre="correo" tipo="email" />
            <Campo etiqueta={t('phone')} nombre="telefono" tipo="tel" />
            <Campo etiqueta={t('address')} nombre="direccion" />
            <Campo etiqueta={t('city')} nombre="ciudad" />
            <Campo etiqueta={t('country')} nombre="pais" />
            <Campo etiqueta={t('amount')} nombre="monto" tipo="number" />
            <label className="campo">
              <span>{t('currency')}</span>
              <select name="moneda">
                <option value="HNL">HNL (L)</option>
                <option value="USD">USD ($)</option>
              </select>
            </label>
            <label className="campo">
              <span>{t('frequency')}</span>
              <select name="frecuencia">
                <option value="unica">{t('once')}</option>
                <option value="mensual">{t('monthly')}</option>
              </select>
            </label>
          </>
        )}

        {paso === 2 && (
          <>
            <label className="opcion">
              <input type="radio" name="metodo" value="transferencia" />
              {t('transfer')}
            </label>
            <label className="opcion">
              <input type="radio" name="metodo" value="deposito" />
              {t('deposit')}
            </label>
            <label className="opcion">
              <input type="radio" name="metodo" value="link_pago" />
              {t('paymentLink')}
            </label>
            <div className="recuadro">{t('paymentPlaceholder')}</div>
          </>
        )}

        {paso === 3 && (
          <label className="campo">
            <span>{t('uploadReceipt')}</span>
            <input type="file" name="comprobante" accept="image/*,.pdf" />
          </label>
        )}

        <div className="botones">
          {paso > 1 && (
            <button
              type="button"
              className="boton-secundario"
              onClick={() => setPaso(paso - 1)}
            >
              {t('back')}
            </button>
          )}
          <button type="submit" className="boton">
            {paso < 3 ? t('next') : t('finish')}
          </button>
        </div>
      </form>
    </main>
  )
}
