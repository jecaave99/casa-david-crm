import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

const API = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? 'http://localhost:8080' : '')
function Campo({ etiqueta, children }) {
  return (
    <label className="campo">
      <span>{etiqueta}</span>
      {children}
    </label>
  )
}

function leerUtm() {
  const params = new URLSearchParams(window.location.search)
  return {
    utm_source: params.get('utm_source') || '',
    utm_medium: params.get('utm_medium') || '',
    utm_campaign: params.get('utm_campaign') || '',
  }
}

const datosIniciales = {
  tipo_persona: 'particular',
  nombre: '',
  correo: '',
  telefono: '',
  ciudad: '',
  monto: '',
  moneda: 'HNL',
  solicita_recibo: false,
  tipo_documento: 'identidad',
  numero_documento: '',
  direccion: '',
}

export default function Donar() {
  const { t, i18n } = useTranslation()
  const [paso, setPaso] = useState(1)
  const [enviado, setEnviado] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [errorEnvio, setErrorEnvio] = useState('')
  const [datos, setDatos] = useState(datosIniciales)
  const [utm] = useState(leerUtm)
  const [metodos, setMetodos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [errorMetodos, setErrorMetodos] = useState(false)
  const [forma, setForma] = useState('')
  const [cuentaId, setCuentaId] = useState('')
  const [archivo, setArchivo] = useState(null)
  const [copiado, setCopiado] = useState(false)
  const [abrioEnlace, setAbrioEnlace] = useState(false)
  const [aceptaPrivacidad, setAceptaPrivacidad] = useState(false)

  useEffect(() => {
    fetch(`${API}/api/metodos-pago`, { headers: { Accept: 'application/json' } })
      .then((respuesta) => {
        if (!respuesta.ok) throw new Error('Error al cargar los métodos de pago')
        return respuesta.json()
      })
      .then(setMetodos)
      .catch(() => setErrorMetodos(true))
      .finally(() => setCargando(false))
  }, [])

  const transferencias = metodos.filter((m) => m.tipo === 'transferencia')
  const enlace = metodos.find((m) => m.tipo === 'link_pago')
  const cuenta = transferencias.find((m) => String(m.id) === cuentaId)
  const pagoListo =
    forma === 'link'
      ? Boolean(enlace) && abrioEnlace
      : forma === 'transferencia' && Boolean(cuenta) && Boolean(archivo)
  const puedeFinalizar = pagoListo && aceptaPrivacidad

  const limpiar = (nombre, valor, previo) => {
    const letras = /[^\p{L}\s.'-]/gu
    switch (nombre) {
      case 'nombre':
        return previo.tipo_persona === 'empresa'
          ? valor.replace(/[^\p{L}\p{N}\s.,&'-]/gu, '')
          : valor.replace(letras, '')
      case 'ciudad':
        return valor.replace(letras, '')
      case 'telefono':
        return valor.replace(/\D/g, '').slice(0, 15)
      case 'monto': {
        const limpio = valor.replace(/[^\d.]/g, '')
        const [entero, ...resto] = limpio.split('.')
        return resto.length ? `${entero}.${resto.join('').slice(0, 2)}` : entero
      }
      case 'numero_documento':
        return previo.tipo_documento === 'pasaporte' || previo.tipo_documento === 'otro'
          ? valor.replace(/[^A-Za-z0-9]/g, '').slice(0, 20)
          : valor.replace(/\D/g, '').slice(0, 14)
      default:
        return valor
    }
  }

  const cambiar = (evento) => {
    const { name, type, value, checked } = evento.target
    setDatos((previo) => {
      if (type === 'checkbox') return { ...previo, [name]: checked }
      const nuevo = { ...previo, [name]: limpiar(name, value, previo) }
      if (name === 'tipo_documento') nuevo.numero_documento = ''
      if (name === 'tipo_persona') {
        nuevo.tipo_documento = value === 'empresa' ? 'rtn' : 'identidad'
        nuevo.numero_documento = ''
      }
      return nuevo
    })
  }

  const irAPaso = (numero) => {
    setPaso(numero)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const cambiarIdioma = (idioma) => {
    i18n.changeLanguage(idioma)
    try {
      localStorage.setItem('idioma', idioma)
    } catch {
      // sin almacenamiento disponible
    }
  }

  const copiar = async (texto) => {
    try {
      await navigator.clipboard.writeText(texto)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 1500)
    } catch {
      // el navegador no permite copiar
    }
  }

  const alEnviar = (evento) => {
    evento.preventDefault()
    if (paso === 1) {
      irAPaso(2)
      return
    }
    if (!puedeFinalizar) return

    const formulario = new FormData()
    Object.entries({ ...datos, ...utm }).forEach(([clave, valor]) => {
      formulario.append(clave, valor)
    })
    formulario.append('metodo_pago_id', forma === 'transferencia' ? cuentaId : enlace?.id ?? '')
    if (archivo) formulario.append('comprobante', archivo)

    formulario.append('idioma', i18n.language?.startsWith('es') ? 'es' : 'en')

    setEnviando(true)
    setErrorEnvio('')
    fetch(`${API}/api/donaciones`, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: formulario,
    })
      .then((respuesta) => {
        if (!respuesta.ok) throw new Error('No se pudo enviar')
        setEnviado(true)
      })
      .catch(() => setErrorEnvio(t('sendError')))
      .finally(() => setEnviando(false))
  }

  if (enviado) {
    return (
      <main className="donar">
        <div className="donar-columna donar-tarjeta centrada">
          <span className="donar-logo"><img src="/logo.jpg" alt="Casa David Honduras" /></span>
          <h1>{t('thanks')}</h1>
          <p className="donar-subtitulo">{t('thanksText')}</p>
                    <div className="donar-acciones">
            <a href="https://casadavid.org" className="boton verde">
              {t('visitSite')}
            </a>
            <button
              type="button"
              className="boton-secundario"
              onClick={() => window.location.reload()}
            >
              {t('donateAgain')}
            </button>
          </div>
        </div>
      </main>
    )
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

        <div className="donar-tarjeta">
          <h1>{t('title')}</h1>
          <p className="donar-subtitulo">{t('subtitle')}</p>

          <div className="donar-pasos" aria-hidden="true">
            {[1, 2].map((numero) => (
              <div key={numero} className={numero <= paso ? 'hecho' : undefined} />
            ))}
          </div>
          <p className="donar-paso">
            {paso} / 2 · {t('step' + paso)}
          </p>

          <form onSubmit={alEnviar}>
            {paso === 1 && (
              <div className="donar-bloque">
                <Campo etiqueta={t('personType')}>
                  <select name="tipo_persona" value={datos.tipo_persona} onChange={cambiar}>
                    <option value="particular">{t('individual')}</option>
                    <option value="empresa">{t('company')}</option>
                  </select>
                </Campo>
                <Campo etiqueta={t('name')}>
                  <input name="nombre" required maxLength={100} value={datos.nombre} onChange={cambiar} />
                </Campo>
                <Campo etiqueta={t('email')}>
                  <input name="correo" type="email" required pattern="[^\s@]+@[^\s@]+\.[A-Za-z]{2,}" title="nombre@correo.com" value={datos.correo} onChange={cambiar} />
                </Campo>
                <Campo etiqueta={t('phone')}>
                  <input name="telefono" type="tel" inputMode="numeric" maxLength={15} required={datos.solicita_recibo} value={datos.telefono} onChange={cambiar} />
                </Campo>
                <Campo etiqueta={t('city')}>
                  <input name="ciudad" required={datos.solicita_recibo} value={datos.ciudad} onChange={cambiar} />
                </Campo>

                <div className="donar-monto">
                  <div>
                    <Campo etiqueta={t('amount')}>
                      <input
                        name="monto"
                        type="text" inputMode="decimal" maxLength={12} placeholder="0.00"
                        required
                        value={datos.monto}
                        onChange={cambiar}
                       
                      />
                    </Campo>
                  </div>
                  <div className="donar-moneda">L (HNL)</div>
                </div>

                <label className="campo campo-check">
                  <input
                    type="checkbox"
                    name="solicita_recibo"
                    checked={datos.solicita_recibo}
                    onChange={cambiar}
                  />
                  <span>{t('wantReceipt')}</span>
                </label>

                {datos.solicita_recibo && (
                  <div className="donar-recibo">
                    <p className="donar-nota">{t('receiptHint')}</p>
                    <Campo etiqueta={t('documentType')}>
                      <select name="tipo_documento" value={datos.tipo_documento} onChange={cambiar}>
                        {datos.tipo_persona === 'empresa' ? (
                          <option value="rtn">{t('docTax')}</option>
                        ) : (
                          <>
                            <option value="identidad">{t('docId')}</option>
                            <option value="rtn">{t('docTax')}</option>
                            <option value="pasaporte">{t('docPassport')}</option>
                            <option value="otro">{t('docOther')}</option>
                          </>
                        )}
                      </select>
                    </Campo>
                    <Campo etiqueta={t('documentNumber')}>
                      <input name="numero_documento" required value={datos.numero_documento} onChange={cambiar} />
                    </Campo>
                    <Campo etiqueta={t('address')}>
                      <input name="direccion" required value={datos.direccion} onChange={cambiar} />
                    </Campo>
                  </div>
                )}
              </div>
            )}

            {paso === 2 && (
              <div className="donar-bloque">
                {cargando && <p className="donar-nota" role="status">{t('loading')}</p>}
                {errorMetodos && (
                  <p className="alerta error" role="alert">{t('noMethods')}</p>
                )}

                {!cargando && !errorMetodos && (
                  <>
                    <p className="donar-pregunta">{t('howToDonate')}</p>
                    <div className="donar-formas">
                      {transferencias.length > 0 && (
                        <button type="button" onClick={() => setForma('transferencia')} className="donar-forma" aria-pressed={forma === 'transferencia'}>
                          {t('transfer')}
                        </button>
                      )}
                      {enlace && (
                        <button type="button" onClick={() => setForma('link')} className="donar-forma" aria-pressed={forma === 'link'}>
                          {t('paymentLink')}
                        </button>
                      )}
                    </div>

                    {forma === 'transferencia' && (
                      <div className="donar-bloque">
                        <Campo etiqueta={t('chooseBank')}>
                          <select value={cuentaId} onChange={(e) => setCuentaId(e.target.value)} required>
                            <option value="">{t('selectPlaceholder')}</option>
                            {transferencias.map((m) => (
                              <option key={m.id} value={m.id}>
                                {m.banco}
                                {m.tipo_cuenta ? ` · ${t('accountType.' + m.tipo_cuenta)}` : ''}
                              </option>
                            ))}
                          </select>
                        </Campo>

                        {cuenta && (
                          <div className="donar-caja">
                            <dl className="detalle">
                              <div>
                                <dt>{t('bank')}</dt>
                                <dd>{cuenta.banco}</dd>
                              </div>
                              <div>
                                <dt>{t('holder')}</dt>
                                <dd>{cuenta.titular}</dd>
                              </div>
                              <div>
                                <dt>{t('accountNumber')}</dt>
                                <dd>
                                  <span className="num">{cuenta.numero_cuenta}</span>
                                  <button
                                    type="button"
                                    onClick={() => copiar(cuenta.numero_cuenta)}
                                    className="boton-secundario chico"
                                  >
                                    {copiado ? t('copied') : t('copy')}
                                  </button>
                                </dd>
                              </div>
                              {cuenta.tipo_cuenta && (
                                <div>
                                  <dt>{t('accountTypeLabel')}</dt>
                                  <dd>{t('accountType.' + cuenta.tipo_cuenta)}</dd>
                                </div>
                              )}
                            </dl>
                            {cuenta.moneda !== datos.moneda && (
                              <p className="donar-nota destacada">
                                {t('currencyNote', { currency: cuenta.moneda })}
                              </p>
                            )}
                            <p className="donar-nota" style={{ marginTop: 12 }}>{t('transferHint')}</p>
                          </div>
                        )}

                        <Campo etiqueta={t('uploadReceipt')}>
                          <input
                            type="file"
                            accept="image/*,.pdf"
                            onChange={(e) => setArchivo(e.target.files[0] ?? null)}
                            className="peer sr-only"
                          />
                          <span className="donar-archivo peer-focus-visible:ring-2 peer-focus-visible:ring-marca/40">
                            <strong>{t('chooseFile')}</strong>
                            <span>{archivo ? archivo.name : t('noFile')}</span>
                          </span>
                        </Campo>
                      </div>
                    )}

                    {forma === 'link' && enlace && (
                      <div className="donar-caja donar-bloque">
                        <p className="donar-nota">{t('linkHint')}</p>
                        <a
                          href={enlace.url_pago}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="boton verde"
                          onClick={() => setAbrioEnlace(true)}
                        >
                          {t('openPayment')}
                        </a>
                        {!abrioEnlace && <p className="donar-nota">{t('openLinkFirst')}</p>}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {errorEnvio && <p className="alerta error" role="alert">{errorEnvio}</p>}

            {paso === 2 && !cargando && !errorMetodos && (
              <label className="campo campo-check donar-privacidad">
                <input
                  type="checkbox"
                  checked={aceptaPrivacidad}
                  onChange={(e) => setAceptaPrivacidad(e.target.checked)}
                />
                <span>
                  {t('privacyAccept')}{' '}
                                      <a
                    href="/privacidad"
                    target="_blank"
                    onClick={(e) => {
                      e.preventDefault()
                      window.open('/privacidad', '_blank')
                    }}
                  >
                    {t('privacidad.titulo')}
                  </a>
                </span>
              </label>
            )}

            <div className="donar-pie">
              {paso > 1 ? (
                <button
                  type="button"
                  onClick={() => irAPaso(1)}
                  className="boton-secundario"
                >
                  {t('back')}
                </button>
              ) : (
                <span className="hidden sm:block" />
              )}
              <button
                type="submit"
                disabled={(paso === 2 && !puedeFinalizar) || enviando}
                className="boton"
              >
                {paso === 1 ? t('next') : enviando ? t('sending') : t('finish')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  )
}