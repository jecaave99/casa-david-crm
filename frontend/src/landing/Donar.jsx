import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8080'

const estiloInput =
  'w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-base text-tinta outline-none focus:border-marca focus:ring-2 focus:ring-marca/30'
const botonPrimario =
  'rounded-xl bg-marca px-4 py-3 font-bold uppercase tracking-wide text-white shadow-md transition hover:bg-marca-oscuro disabled:cursor-not-allowed disabled:opacity-50 sm:px-6'
const botonSecundario =
  'rounded-xl bg-menta px-6 py-3 font-bold uppercase tracking-wide text-tinta shadow-md transition hover:bg-menta-oscuro'

const clasesForma = (activa) =>
  `rounded-xl border-2 p-4 text-left font-bold transition ${
    activa
      ? 'border-marca bg-marca/10 text-marca'
      : 'border-slate-200 bg-white text-tinta hover:border-marca'
  }`

function Campo({ etiqueta, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-tinta">{etiqueta}</span>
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
  const puedeFinalizar =
    forma === 'link'
      ? Boolean(enlace)
      : forma === 'transferencia' && Boolean(cuenta) && Boolean(archivo)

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
      <main className="min-h-screen bg-fondo px-4 py-10 font-marca text-tinta">
        <div className="mx-auto max-w-xl rounded-2xl bg-white p-6 text-center shadow-lg sm:p-8">
          <img src="/logo.jpg" alt="Casa David Honduras" className="mx-auto mb-6 h-20 w-auto sm:h-24" />
          <h1 className="text-2xl font-extrabold italic text-marca sm:text-3xl">{t('thanks')}</h1>
          <p className="mt-3 sm:text-lg">{t('thanksText')}</p>
          <a href="https://casadavid.org" className={`mt-6 inline-block ${botonSecundario}`}>
            {t('visitSite')}
          </a>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-fondo px-4 py-8 font-marca text-tinta">
      <div className="mx-auto max-w-xl">
        <div className="mb-4 flex justify-end gap-2">
          {['en', 'es'].map((idioma) => (
            <button
              key={idioma}
              type="button"
              onClick={() => cambiarIdioma(idioma)}
              className={`rounded-full px-4 py-1.5 text-sm font-bold uppercase shadow-sm ${
                i18n.language === idioma ? 'bg-marca text-white' : 'bg-white text-marca'
              }`}
            >
              {idioma}
            </button>
          ))}
        </div>

        <a href="https://casadavid.org" className="block">
          <img src="/logo.jpg" alt="Casa David Honduras" className="mx-auto h-16 w-auto rounded-xl sm:h-24" />
        </a>

        <div className="mt-4 rounded-2xl bg-white p-5 shadow-lg sm:mt-6 sm:p-8">
          <h1 className="text-2xl font-extrabold italic text-marca sm:text-3xl">{t('title')}</h1>
          <p className="mb-6 mt-1 italic text-slate-600 sm:text-lg">{t('subtitle')}</p>

          <div className="mb-2 flex gap-2" aria-hidden="true">
            {[1, 2].map((numero) => (
              <div
                key={numero}
                className={`h-2 flex-1 rounded-full ${numero <= paso ? 'bg-marca' : 'bg-slate-200'}`}
              />
            ))}
          </div>
          <p className="mb-5 text-sm font-medium text-slate-500">
            {paso} / 2 · {t('step' + paso)}
          </p>

          <form onSubmit={alEnviar}>
            {paso === 1 && (
              <div className="space-y-4">
                <Campo etiqueta={t('personType')}>
                  <select name="tipo_persona" value={datos.tipo_persona} onChange={cambiar} className={estiloInput}>
                    <option value="particular">{t('individual')}</option>
                    <option value="empresa">{t('company')}</option>
                  </select>
                </Campo>
                <Campo etiqueta={t('name')}>
                  <input name="nombre" required maxLength={100} value={datos.nombre} onChange={cambiar} className={estiloInput} />
                </Campo>
                <Campo etiqueta={t('email')}>
                  <input name="correo" type="email" required value={datos.correo} onChange={cambiar} className={estiloInput} />
                </Campo>
                <Campo etiqueta={t('phone')}>
                  <input name="telefono" type="tel" inputMode="numeric" maxLength={15} value={datos.telefono} onChange={cambiar} className={estiloInput} />
                </Campo>
                <Campo etiqueta={t('city')}>
                  <input name="ciudad" value={datos.ciudad} onChange={cambiar} className={estiloInput} />
                </Campo>

                <div className="grid grid-cols-3 items-end gap-3">
                  <div className="col-span-2">
                    <Campo etiqueta={t('amount')}>
                      <input
                        name="monto"
                        type="text" inputMode="decimal" maxLength={12} placeholder="0.00"
                        required
                        value={datos.monto}
                        onChange={cambiar}
                        className={estiloInput}
                      />
                    </Campo>
                  </div>
                  <div className="flex items-end pb-2.5 text-lg font-bold text-marca">L (HNL)</div>
                </div>

                <label className="flex items-start gap-3 rounded-xl bg-fondo p-3">
                  <input
                    type="checkbox"
                    name="solicita_recibo"
                    checked={datos.solicita_recibo}
                    onChange={cambiar}
                    className="mt-1 h-5 w-5 accent-marca"
                  />
                  <span className="text-sm">{t('wantReceipt')}</span>
                </label>

                {datos.solicita_recibo && (
                  <div className="space-y-4 rounded-xl border-2 border-menta p-4">
                    <p className="text-sm text-slate-600">{t('receiptHint')}</p>
                    <Campo etiqueta={t('documentType')}>
                      <select name="tipo_documento" value={datos.tipo_documento} onChange={cambiar} className={estiloInput}>
                        <option value="identidad">{t('docId')}</option>
                        <option value="rtn">{t('docTax')}</option>
                        <option value="pasaporte">{t('docPassport')}</option>
                        <option value="otro">{t('docOther')}</option>
                      </select>
                    </Campo>
                    <Campo etiqueta={t('documentNumber')}>
                      <input name="numero_documento" required value={datos.numero_documento} onChange={cambiar} className={estiloInput} />
                    </Campo>
                    <Campo etiqueta={t('address')}>
                      <input name="direccion" value={datos.direccion} onChange={cambiar} className={estiloInput} />
                    </Campo>
                  </div>
                )}
              </div>
            )}

            {paso === 2 && (
              <div className="space-y-4">
                {cargando && <p className="text-slate-600">{t('loading')}</p>}
                {errorMetodos && (
                  <p className="rounded-xl bg-red-50 p-3 text-red-700">{t('noMethods')}</p>
                )}

                {!cargando && !errorMetodos && (
                  <>
                    <p className="font-medium">{t('howToDonate')}</p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {transferencias.length > 0 && (
                        <button type="button" onClick={() => setForma('transferencia')} className={clasesForma(forma === 'transferencia')}>
                          {t('transfer')}
                        </button>
                      )}
                      {enlace && (
                        <button type="button" onClick={() => setForma('link')} className={clasesForma(forma === 'link')}>
                          {t('paymentLink')}
                        </button>
                      )}
                    </div>

                    {forma === 'transferencia' && (
                      <div className="space-y-4">
                        <Campo etiqueta={t('chooseBank')}>
                          <select value={cuentaId} onChange={(e) => setCuentaId(e.target.value)} required className={estiloInput}>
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
                          <div className="rounded-xl bg-fondo p-4">
                            <dl className="space-y-2 text-sm">
                              <div className="flex justify-between gap-3">
                                <dt className="text-slate-500">{t('bank')}</dt>
                                <dd className="font-bold">{cuenta.banco}</dd>
                              </div>
                              <div className="flex justify-between gap-3">
                                <dt className="text-slate-500">{t('holder')}</dt>
                                <dd className="text-right font-bold">{cuenta.titular}</dd>
                              </div>
                              <div className="flex items-center justify-between gap-3">
                                <dt className="text-slate-500">{t('accountNumber')}</dt>
                                <dd className="flex flex-wrap items-center justify-end gap-2 font-bold">
                                  <span className="break-all">{cuenta.numero_cuenta}</span>
                                  <button
                                    type="button"
                                    onClick={() => copiar(cuenta.numero_cuenta)}
                                    className="rounded-lg bg-white px-3 py-1.5 text-sm font-bold text-marca shadow-sm"
                                  >
                                    {copiado ? t('copied') : t('copy')}
                                  </button>
                                </dd>
                              </div>
                              {cuenta.tipo_cuenta && (
                                <div className="flex justify-between gap-3">
                                  <dt className="text-slate-500">{t('accountTypeLabel')}</dt>
                                  <dd className="font-bold">{t('accountType.' + cuenta.tipo_cuenta)}</dd>
                                </div>
                              )}
                            </dl>
                            {cuenta.moneda !== datos.moneda && (
                              <p className="mt-3 text-sm font-medium text-marca-oscuro">
                                {t('currencyNote', { currency: cuenta.moneda })}
                              </p>
                            )}
                            <p className="mt-3 text-sm text-slate-600">{t('transferHint')}</p>
                          </div>
                        )}

                        <Campo etiqueta={t('uploadReceipt')}>
                          <input
                            type="file"
                            accept="image/*,.pdf"
                            onChange={(e) => setArchivo(e.target.files[0] ?? null)}
                            className="peer sr-only"
                          />
                          <span className="flex items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-white p-3 peer-focus-visible:ring-2 peer-focus-visible:ring-marca/30">
                            <span className="shrink-0 rounded-lg bg-menta px-3 py-2 text-sm font-bold">
                              {t('chooseFile')}
                            </span>
                            <span className="min-w-0 truncate text-sm text-slate-600">
                              {archivo ? archivo.name : t('noFile')}
                            </span>
                          </span>
                        </Campo>
                      </div>
                    )}

                    {forma === 'link' && enlace && (
                      <div className="space-y-4 rounded-xl bg-fondo p-4">
                        <p className="text-sm text-slate-600">{t('linkHint')}</p>
                        <a
                          href={enlace.url_pago}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-block ${botonSecundario}`}
                        >
                          {t('openPayment')}
                        </a>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {errorEnvio && <p className="mt-4 text-sm font-medium text-red-600">{errorEnvio}</p>}

            <div className="mt-8 flex justify-between gap-3">
              {paso > 1 ? (
                <button
                  type="button"
                  onClick={() => irAPaso(1)}
                  className="flex-1 rounded-xl border-2 border-marca px-4 py-3 font-bold uppercase tracking-wide text-marca sm:flex-none sm:px-6"
                >
                  {t('back')}
                </button>
              ) : (
                <span className="hidden sm:block" />
              )}
              <button
                type="submit"
                disabled={(paso === 2 && !puedeFinalizar) || enviando}
                className={`flex-1 sm:flex-none ${botonPrimario}`}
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
