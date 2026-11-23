import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { obtenerDonaciones } from './services/donacionesService.js'
import { obtenerCampanas } from './services/campanasService.js'
import { Persona } from './Avatar.jsx'
import Icono from './Icono.jsx'
import EtiquetaEstado from './EtiquetaEstado.jsx'
import { obtenerDonantes } from './services/donantesService.js'

const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
const L = (n) => 'L ' + n.toLocaleString('es-HN', { maximumFractionDigits: 2 })

const PERIODOS = [
  { valor: '30', texto: '30 días', dias: 30 },
  { valor: '90', texto: '90 días', dias: 90 },
  { valor: 'anio', texto: 'Este año' },
  { valor: 'todo', texto: 'Todo' },
]

const ESTADOS = [
  { nombre: 'Confirmada', plural: 'Confirmadas', clase: 'estado-confirmada' },
  { nombre: 'Pendiente', plural: 'Pendientes', clase: 'estado-pendiente' },
  { nombre: 'Rechazada', plural: 'Rechazadas', clase: 'estado-rechazada' },
]

// Clave "YYYY-MM-DD" con la hora local (evita desfases por zona horaria)
const claveDia = (fecha) =>
  `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`
const claveMes = (fecha) => claveDia(fecha).slice(0, 7)

// "2026-11-09" -> "9 nov"
function formatoFecha(texto) {
  const [, mes, dia] = texto.split('-')
  return `${Number(dia)} ${MESES[Number(mes) - 1].toLowerCase()}`
}

// Fechas del período elegido y del período anterior (para comparar)
function limites(periodo, hoy) {
  const opcion = PERIODOS.find((p) => p.valor === periodo)
  if (opcion.dias) {
    const haceDias = (n) => claveDia(new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - n))
    return {
      desde: haceDias(opcion.dias - 1),
      previoDesde: haceDias(opcion.dias * 2 - 1),
      previoHasta: haceDias(opcion.dias),
      comparacion: `los ${opcion.dias} días previos`,
    }
  }
  if (periodo === 'anio') return { desde: `${hoy.getFullYear()}-01-01` }
  return { desde: '' }
}

// Agrupa donaciones por una clave: cuenta (n) y suma (t)
function agrupar(lista, clave) {
  const grupos = {}
  lista.forEach((d) => {
    const k = clave(d)
    grupos[k] = grupos[k] || { n: 0, t: 0 }
    grupos[k].n += 1
    grupos[k].t += d.monto
  })
  return Object.entries(grupos).sort((a, b) => b[1].t - a[1].t)
}

const sumar = (lista) => lista.reduce((s, d) => s + d.monto, 0)

// Diferencia contra el período anterior
function Cambio({ actual, previo, comparacion, formato = (n) => n }) {
  if (!comparacion) return null
  const diferencia = actual - previo
  if (previo === 0 && actual === 0) return <>Sin movimiento en {comparacion}</>
  if (previo === 0) return <>Sin donaciones en {comparacion}</>
  if (diferencia === 0) return <>Igual que en {comparacion}</>
  return (
    <>
      <span className={diferencia > 0 ? 'sube' : 'baja'}>
        {diferencia > 0 ? '+' : '−'}{formato(Math.abs(diferencia))}
      </span>{' '}
      frente a {comparacion}
    </>
  )
}

function Ranking({ datos }) {
  if (datos.length === 0) return <p className="panel-vacio">Sin donaciones confirmadas en este período.</p>
  const max = datos[0][1].t || 1
  return (
    <ul className="lista-barras">
      {datos.map(([nombre, v]) => (
        <li key={nombre}>
          <span className="nombre" title={nombre}>{nombre}</span>
          <span className="cifra">
            {L(v.t)}
            <small>{v.n} {v.n === 1 ? 'donación' : 'donaciones'}</small>
          </span>
          <div className="pista">
            <div className="relleno" style={{ width: `${(v.t / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}

function ColumnasPorMes({ meses }) {
  const [activo, setActivo] = useState(null)
  // La gráfica se dibuja con el ancho real de la tarjeta para que el texto no se achique en celular
  const [W, setW] = useState(640)
  const caja = useRef(null)

  useEffect(() => {
    const observador = new ResizeObserver(([entrada]) => setW(Math.max(260, Math.round(entrada.contentRect.width))))
    observador.observe(caja.current)
    return () => observador.disconnect()
  }, [])

  const H = W < 480 ? 200 : 240, mi = 48, md = 8, ms = 22, mb = 28
  const max = Math.max(2000, Math.ceil(Math.max(...meses.map((m) => m.total)) / 2000) * 2000)
  const ancho = (W - mi - md) / meses.length
  const bw = Math.min(56, ancho * 0.6)
  const r = 3
  const alto = H - mb - ms
  // Si las columnas son angostas, el monto se abrevia para que no se encime
  const etiqueta = (n) =>
    ancho >= 70 ? L(Math.round(n)) : n >= 1000 ? `${(n / 1000).toLocaleString('es-HN', { maximumFractionDigits: 1 })} mil` : Math.round(n)

  return (
    <div className="grafica" ref={caja}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Donaciones confirmadas por mes, en lempiras">
        {[0, 1, 2, 3, 4].map((k) => {
          const v = (max / 4) * k
          const y = H - mb - alto * (v / max)
          return (
            <g key={k}>
              <line className="grilla" x1={mi} x2={W - md} y1={y} y2={y} />
              <text x={mi - 8} y={y + 4} textAnchor="end">{v >= 1000 ? `${(v / 1000).toLocaleString('es-HN')} mil` : v}</text>
            </g>
          )
        })}
        {meses.map((m, i) => {
          const h = alto * (m.total / max)
          const x = mi + ancho * i + (ancho - bw) / 2
          const y = H - mb - h
          const esActual = i === meses.length - 1
          const d = h < r
            ? `M${x},${H - mb} V${y} H${x + bw} V${H - mb} Z`
            : `M${x},${H - mb} V${y + r} Q${x},${y} ${x + r},${y} H${x + bw - r} Q${x + bw},${y} ${x + bw},${y + r} V${H - mb} Z`
          const mostrar = () => setActivo({ ...m, esActual, izquierda: ((x + bw / 2) / W) * 100, arriba: (y / H) * 100 })
          return (
            <g key={m.clave}>
              {m.total > 0 && (
                <path
                  className={`columna-mes${esActual ? ' actual' : ''}`}
                  d={d}
                  tabIndex={0}
                  aria-label={`${m.nombre}: ${L(m.total)}${esActual ? ' (mes en curso)' : ''}`}
                  onMouseEnter={mostrar}
                  onMouseLeave={() => setActivo(null)}
                  onFocus={mostrar}
                  onBlur={() => setActivo(null)}
                />
              )}
              <text className={`valor${ancho < 70 ? ' compacta' : ''}`} x={x + bw / 2} y={y - 6} textAnchor="middle">{etiqueta(m.total)}</text>
              <text x={x + bw / 2} y={H - 8} textAnchor="middle">{m.nombre}</text>
            </g>
          )
        })}
      </svg>
      {activo && (
        <div className="grafica-globo" style={{ left: `${activo.izquierda}%`, top: `${activo.arriba}%` }}>
          {activo.nombre}: {L(activo.total)} · {activo.n} {activo.n === 1 ? 'donación' : 'donaciones'}
          {activo.esActual ? ' · mes en curso' : ''}
        </div>
      )}
    </div>
  )
}

function Esqueleto() {
  return (
    <div aria-hidden="true">
      <div className="kpis">
        {[0, 1, 2, 3, 4].map((n) => (
          <div key={n} className="kpi">
            <span className="esqueleto" style={{ width: 90 }} />
            <span className="esqueleto" style={{ width: 120, height: 24, marginTop: 12 }} />
            <span className="esqueleto" style={{ width: 140, marginTop: 10 }} />
          </div>
        ))}
      </div>
      <div className="rejilla-resumen">
        <div className="panel"><span className="esqueleto" style={{ width: 220 }} /><span className="esqueleto" style={{ height: 220, marginTop: 20 }} /></div>
        <div className="panel"><span className="esqueleto" style={{ width: 180 }} /><span className="esqueleto" style={{ height: 220, marginTop: 20 }} /></div>
      </div>
    </div>
  )
}

export default function Resumen() {
  const [donaciones, setDonaciones] = useState(null)
  const [campanas, setCampanas] = useState([])
  const [listaDonantes, setListaDonantes] = useState([])
  const [error, setError] = useState('')
  const [periodo, setPeriodo] = useState('30')
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    let activo = true
    obtenerDonaciones()
      .then((datos) => {
        if (!activo) return
        setDonaciones(datos)
        setError('')
      })
      .catch((e) => activo && setError(e.message || 'No se pudo cargar el resumen.'))
    // Si las campañas fallan, el resto del resumen se muestra igual
    obtenerCampanas()
      .then((datos) => activo && setCampanas(datos))
      .catch(() => {})
    // Si los donantes fallan, el resto del resumen se muestra igual
    obtenerDonantes()
    .then((datos) => activo && setListaDonantes(datos))
    .catch(() => {})
    return () => {
      activo = false
    }
  }, [intento])
    

  if (error) {
    return (
      <section>
        <div className="encabezado"><h1>Resumen</h1></div>
        <p className="alerta error" role="alert">
          <Icono nombre="alerta" />
          No se pudo cargar el resumen. {error}
          <button type="button" className="boton-texto" onClick={() => { setError(''); setIntento((n) => n + 1) }}>Reintentar</button>
        </p>
      </section>
    )
  }

  if (!donaciones) {
    return (
      <section>
        <div className="encabezado">
          <div>
            <h1>Resumen</h1>
            <p className="descripcion" role="status">Cargando donaciones...</p>
          </div>
        </div>
        <Esqueleto />
      </section>
    )
  }

  const hoy = new Date()
  const { desde, previoDesde, previoHasta, comparacion } = limites(periodo, hoy)
  const enPeriodo = (d) => !desde || d.fecha >= desde
  const enPrevio = (d) => previoDesde && d.fecha >= previoDesde && d.fecha <= previoHasta

  const todasConfirmadas = donaciones.filter((d) => d.estado === 'Confirmada')
  // Las pendientes se muestran todas, sin importar el período
  const pendientes = donaciones.filter((d) => d.estado === 'Pendiente')
  const montoPendiente = sumar(pendientes)

  const delPeriodo = donaciones.filter(enPeriodo)
  const confirmadas = todasConfirmadas.filter(enPeriodo)
  const previas = todasConfirmadas.filter(enPrevio)

  const total = sumar(confirmadas)
  const totalPrevio = sumar(previas)
  const donantes = new Set(confirmadas.map((d) => d.donanteId)).size
  const donantesPrevios = new Set(previas.map((d) => d.donanteId)).size

  const conteoPorDonante = {} // Conteo de donaciones por cada donante en el período
  confirmadas.forEach((d) => {
  conteoPorDonante[d.donanteId] = (conteoPorDonante[d.donanteId] || 0) + 1
  })
  const unaSolaVez = Object.values(conteoPorDonante).filter((n) => n === 1).length
  const repetidos = Object.values(conteoPorDonante).filter((n) => n > 1).length

  const promedio = confirmadas.length ? total / confirmadas.length : 0

  const nuevosDonantes = listaDonantes.filter((d) => d.registro && (!desde || d.registro >= desde)).length //Donantes que se registraron en el período
  const nuevosPrevios = listaDonantes.filter(
  (d) => d.registro && previoDesde && d.registro >= previoDesde && d.registro <= previoHasta
  ).length

  // Últimos 6 meses (el último es el mes en curso)
  const meses = [5, 4, 3, 2, 1, 0].map((atras) => {
    const f = new Date(hoy.getFullYear(), hoy.getMonth() - atras, 1)
    const clave = claveMes(f)
    const delMes = todasConfirmadas.filter((d) => d.fecha.startsWith(clave))
    return { clave, nombre: MESES[f.getMonth()], total: sumar(delMes), n: delMes.length }
  })

  const porOrigen = agrupar(confirmadas, (d) => d.origen).slice(0, 6)
  const porMetodo = agrupar(confirmadas, (d) => d.metodo).slice(0, 6)

  const estados = ESTADOS.map((e) => ({ ...e, n: delPeriodo.filter((d) => d.estado === e.nombre).length }))

  const porFecha = (a, b) => b.fecha.localeCompare(a.fecha)
  const ultimasPendientes = [...pendientes].sort(porFecha).slice(0, 5)
  const ultimas = [...donaciones].sort(porFecha).slice(0, 5)
  const campanasActivas = campanas.filter((c) => c.activa).sort((a, b) => b.totalConfirmado - a.totalConfirmado).slice(0, 5)

  const textoPeriodo = { 30: 'Últimos 30 días', 90: 'Últimos 90 días', anio: `Año ${hoy.getFullYear()}`, todo: 'Todo el historial' }[periodo]

  return (
    <section>
      <div className="encabezado">
        <div>
          <h1>Resumen</h1>
          <p className="descripcion">
            {pendientes.length > 0 ? (
              <>
                <strong>
                  {pendientes.length} {pendientes.length === 1 ? 'donación espera' : 'donaciones esperan'} confirmación
                </strong>{' '}
                por {L(montoPendiente)}.
              </>
            ) : (
              'Todas las donaciones están revisadas.'
            )}
          </p>
        </div>
        <div className="acciones">
          <div className="segmentado" role="group" aria-label="Período del resumen">
            {PERIODOS.map((p) => (
              <button key={p.valor} type="button" aria-pressed={periodo === p.valor} onClick={() => setPeriodo(p.valor)}>
                {p.texto}
              </button>
            ))}
          </div>
          <Link to="/admin/donaciones" className="boton">
            {pendientes.length > 0 ? 'Revisar pendientes' : 'Ver donaciones'}
          </Link>
        </div>
      </div>

      <div className="kpis">
        <div className="kpi principal">
          <span className="kpi-etiqueta"><Icono nombre="moneda" />Total recaudado</span>
          <strong className="kpi-valor" title={L(total)}>{L(total)}</strong>
          <span className="kpi-nota">
            <Cambio actual={total} previo={totalPrevio} comparacion={comparacion} formato={L} />
            {!comparacion && textoPeriodo}
          </span>
        </div>
        <div className="kpi">
          <span className="kpi-etiqueta"><Icono nombre="donaciones" />Donaciones confirmadas</span>
          <strong className="kpi-valor">{confirmadas.length}</strong>
          <span className="kpi-nota">
            <Cambio actual={confirmadas.length} previo={previas.length} comparacion={comparacion} />
            {!comparacion && textoPeriodo}
          </span>
        </div>
        <div className="kpi">
          <span className="kpi-etiqueta"><Icono nombre="donantes" />Donantes</span>
          <strong className="kpi-valor">{donantes}</strong>
          <span className="kpi-nota">
            <Cambio actual={donantes} previo={donantesPrevios} comparacion={comparacion} />
            {!comparacion && 'Personas distintas que donaron'}
          </span>
        </div>
        <div className="kpi">
       <span className="kpi-etiqueta"><Icono nombre="donantes" />Donantes nuevos</span> 
       <strong className="kpi-valor">{nuevosDonantes}</strong>
       <span className="kpi-nota">
        <Cambio actual={nuevosDonantes} previo={nuevosPrevios} comparacion={comparacion} />
        {!comparacion && 'Registrados en este período'}
       </span>
      </div>
      <div className="kpi">
      <span className="kpi-etiqueta"><Icono nombre="donantes" />Una sola vez / Repiten</span>
      <strong className="kpi-valor">{unaSolaVez} / {repetidos}</strong>
     <span className="kpi-nota">Donantes en este período</span>
     </div>
        <div className="kpi">
          <span className="kpi-etiqueta"><Icono nombre="promedio" />Donación promedio</span>
          <strong className="kpi-valor">{confirmadas.length ? L(Math.round(promedio)) : '—'}</strong>
          <span className="kpi-nota">Por donación confirmada</span>
        </div>
        <div className={`kpi${pendientes.length > 0 ? ' atencion' : ''}`}>
          <span className="kpi-etiqueta"><Icono nombre="reloj" />Pendientes por confirmar</span>
          <strong className="kpi-valor">{pendientes.length}</strong>
          <span className="kpi-nota">{pendientes.length > 0 ? `${L(montoPendiente)} en revisión` : 'Nada por revisar'}</span>
        </div>
      </div>

      <div className="rejilla-resumen">
        <div className="columna">
          <div className="panel">
            <div className="panel-cabecera">
              <div>
                <h2>Donaciones confirmadas por mes</h2>
                <p>Monto en lempiras de los últimos 6 meses.</p>
              </div>
              <ul className="leyenda">
                <li><i />Meses anteriores</li>
                <li><i className="actual" />Mes en curso</li>
              </ul>
            </div>
            <ColumnasPorMes meses={meses} />
          </div>

          <div className="rejilla-dos">
            <div className="panel">
              <div className="panel-cabecera">
                <div>
                  <h2>Origen de las donaciones</h2>
                  <p>Por campaña del enlace (utm_campaign). {textoPeriodo}.</p>
                </div>
              </div>
              <Ranking datos={porOrigen} />
            </div>
            <div className="panel">
              <div className="panel-cabecera">
                <div>
                  <h2>Método de pago</h2>
                  <p>Donaciones confirmadas. {textoPeriodo}.</p>
                </div>
              </div>
              <Ranking datos={porMetodo} />
            </div>
          </div>
        </div>

        <div className="columna lateral">
          <div className="panel">
            <div className="panel-cabecera">
              <div>
                <h2>Pendientes por confirmar</h2>
                <p>Revisa el pago en XpressPago o en el banco antes de confirmar.</p>
              </div>
            </div>
            {ultimasPendientes.length === 0 ? (
              <p className="panel-vacio">No hay donaciones pendientes.</p>
            ) : (
              <>
                <ul className="lista-filas">
                  {ultimasPendientes.map((d) => (
                    <li key={d.id}>
                      <Persona nombre={d.donante} detalle={`${formatoFecha(d.fecha)} · ${d.metodo}`} />
                      <span className="monto">{L(d.monto)}</span>
                    </li>
                  ))}
                </ul>
                <div className="panel-pie">
                  <Link to="/admin/donaciones" className="boton-secundario">
                    {pendientes.length > ultimasPendientes.length ? `Ver las ${pendientes.length} pendientes` : 'Confirmar en Donaciones'}
                  </Link>
                </div>
              </>
            )}
          </div>

          <div className="panel">
            <div className="panel-cabecera">
              <div>
                <h2>Estado de las donaciones</h2>
                <p>{textoPeriodo}.</p>
              </div>
            </div>
            {delPeriodo.length === 0 ? (
              <p className="panel-vacio">Sin donaciones en este período.</p>
            ) : (
              <>
                <div className="barra-estados" role="img" aria-label={estados.map((e) => `${e.plural}: ${e.n}`).join(', ')}>
                  {estados.filter((e) => e.n > 0).map((e) => (
                    <div key={e.nombre} className={e.clase} style={{ flex: e.n }} title={`${e.plural}: ${e.n} de ${delPeriodo.length}`} />
                  ))}
                </div>
                <table className="leyenda-tabla">
                  <tbody>
                    {estados.map((e) => (
                      <tr key={e.nombre}>
                        <td><i className={e.clase} />{e.plural}</td>
                        <td className="num">{e.n}</td>
                        <td className="pct">{Math.round((e.n / delPeriodo.length) * 100)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="rejilla-dos">
        <div className="panel">
          <div className="panel-cabecera">
            <h2>Últimas donaciones</h2>
            <Link to="/admin/donaciones" className="enlace">Ver todas</Link>
          </div>
          {ultimas.length === 0 ? (
            <p className="panel-vacio">Aún no hay donaciones registradas.</p>
          ) : (
            <ul className="lista-filas">
              {ultimas.map((d) => (
                <li key={d.id}>
                  <Persona nombre={d.donante} detalle={`${formatoFecha(d.fecha)} · ${d.origen}`} />
                  <span className="lado">
                    <span className="monto">{L(d.monto)}</span>
                    <EtiquetaEstado estado={d.estado} />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="panel">
          <div className="panel-cabecera">
            <h2>Campañas activas</h2>
            <Link to="/admin/campanas" className="enlace">Ver todas</Link>
          </div>
          {campanasActivas.length === 0 ? (
            <p className="panel-vacio">No hay campañas activas.</p>
          ) : (
            <ul className="lista-filas">
              {campanasActivas.map((c) => (
                <li key={c.id}>
                  <span className="persona-datos" style={{ flex: 1 }}>
                    <strong>{c.nombre}</strong>
                    <small>{c.confirmadas} de {c.donaciones} donaciones confirmadas</small>
                  </span>
                  <span className="monto">{L(c.totalConfirmado)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
