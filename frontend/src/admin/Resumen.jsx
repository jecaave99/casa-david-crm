import { useEffect, useState } from 'react'
import { obtenerDonaciones } from './services/donacionesService.js'

const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
const L = (n) => 'L ' + n.toLocaleString('es-HN')

// Clave "YYYY-MM" con la hora local (evita desfases por zona horaria)
const claveMes = (fecha) => `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`

// "2026-11-09" -> "9 nov"
function formatoFecha(texto) {
  const [, mes, dia] = texto.split('-')
  return `${Number(dia)} ${MESES[Number(mes) - 1].toLowerCase()}`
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

function Ranking({ datos }) {
  if (datos.length === 0) return <p className="rs-sub">Sin datos todavía.</p>
  const max = datos[0][1].t || 1
  return datos.map(([nombre, v]) => (
    <div key={nombre} className="rs-fila" title={`${nombre}: ${v.n} donaciones, ${L(v.t)}`}>
      <span>{nombre}</span>
      <div className="rs-pista">
        <div className="rs-rel" style={{ width: `${(v.t / max) * 100}%` }} />
      </div>
      <span className="rs-num">
        {L(v.t)}
        <small>{v.n} donaciones</small>
      </span>
    </div>
  ))
}

function ColumnasPorMes({ meses }) {
  const W = 560, H = 250, mi = 44, md = 8, ms = 14, mb = 28
  const max = Math.max(2000, Math.ceil(Math.max(...meses.map((m) => m.total)) / 2000) * 2000)
  const ancho = (W - mi - md) / meses.length
  const bw = Math.min(46, ancho * 0.6)
  const r = 4

  return (
    <svg className="rs-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Donaciones confirmadas por mes">
      {[0, 1, 2, 3, 4].map((k) => {
        const v = (max / 4) * k
        const y = H - mb - (H - mb - ms) * (v / max)
        return (
          <g key={k}>
            <line className="grilla" x1={mi} x2={W - md} y1={y} y2={y} />
            <text x={mi - 8} y={y + 4} textAnchor="end">{v >= 1000 ? `${v / 1000} mil` : v}</text>
          </g>
        )
      })}
      {meses.map((m, i) => {
        const h = (H - mb - ms) * (m.total / max)
        const x = mi + ancho * i + (ancho - bw) / 2
        const y = H - mb - h
        const d = `M${x},${H - mb} V${y + r} Q${x},${y} ${x + r},${y} H${x + bw - r} Q${x + bw},${y} ${x + bw},${y + r} V${H - mb} Z`
        return (
          <g key={m.clave}>
            <path className="rs-col" fill="#3e8dba" d={d}>
              <title>{`${m.nombre}: ${L(m.total)}${i === meses.length - 1 ? ' (mes en curso)' : ''}`}</title>
            </path>
            <text className="val" x={x + bw / 2} y={y - 6} textAnchor="middle">{L(m.total)}</text>
            <text x={x + bw / 2} y={H - 8} textAnchor="middle">{m.nombre}</text>
          </g>
        )
      })}
    </svg>
  )
}

export default function Resumen() {
  const [donaciones, setDonaciones] = useState([])

  useEffect(() => {
    obtenerDonaciones().then(setDonaciones)
  }, [])

  const hoy = new Date()
  const mesActual = claveMes(hoy)
  const mesPrevio = claveMes(new Date(hoy.getFullYear(), hoy.getMonth() - 1, 1))

  const confirmadas = donaciones.filter((d) => d.estado === 'Confirmada')
  const pendientes = donaciones.filter((d) => d.estado === 'Pendiente')

  const totalDonado = confirmadas.reduce((s, d) => s + d.monto, 0)
  const donantes = new Set(confirmadas.map((d) => d.donanteId)).size
  const delMes = confirmadas.filter((d) => d.fecha.startsWith(mesActual)).length
  const delMesPrevio = confirmadas.filter((d) => d.fecha.startsWith(mesPrevio)).length
  const montoPendiente = pendientes.reduce((s, d) => s + d.monto, 0)

  // Últimos 6 meses (el último es el mes en curso)
  const meses = [5, 4, 3, 2, 1, 0].map((atras) => {
    const f = new Date(hoy.getFullYear(), hoy.getMonth() - atras, 1)
    const clave = claveMes(f)
    const total = confirmadas
      .filter((d) => d.fecha.startsWith(clave))
      .reduce((s, d) => s + d.monto, 0)
    return { clave, nombre: MESES[f.getMonth()], total }
  })

  const porOrigen = agrupar(confirmadas, (d) => d.origen)
  const porMetodo = agrupar(confirmadas, (d) => d.metodo)

  const estados = [
    ['Confirmada', '#3e8dba'],
    ['Pendiente', '#eb6834'],
    ['Rechazada', '#6b7780'],
  ].map(([nombre, color]) => ({
    nombre,
    color,
    n: donaciones.filter((d) => d.estado === nombre).length,
  }))

  const ultimasPendientes = [...pendientes]
    .sort((a, b) => b.fecha.localeCompare(a.fecha))
    .slice(0, 6)

  return (
    <section>
      <h1>Resumen</h1>

      <div className="tarjetas">
        <div className="tarjeta hero">
          <span>Total donado</span>
          <strong>{L(totalDonado)}</strong>
          <small>{confirmadas.length} donaciones confirmadas</small>
        </div>
        <div className="tarjeta">
          <span>Donantes</span>
          <strong>{donantes}</strong>
          <small>personas distintas que han donado</small>
        </div>
        <div className="tarjeta">
          <span>Donaciones del mes</span>
          <strong>{delMes}</strong>
          <small>el mes pasado hubo {delMesPrevio}</small>
        </div>
        <div className="tarjeta accion">
          <span>⚠ Pendientes por confirmar</span>
          <strong>{pendientes.length}</strong>
          <small>{L(montoPendiente)} esperando revisión</small>
        </div>
      </div>

      <div className="rs-grid">
        <div className="rs-card">
          <h2>Donaciones confirmadas por mes</h2>
          <p className="rs-sub">Monto en lempiras. El último mes está en curso.</p>
          <ColumnasPorMes meses={meses} />
        </div>
        <div className="rs-card">
          <h2>¿De dónde llegan las donaciones?</h2>
          <p className="rs-sub">Según el enlace (utm_campaign). Solo confirmadas.</p>
          <Ranking datos={porOrigen} />
        </div>
      </div>

      <div className="rs-grid dos">
        <div className="rs-card">
          <h2>Estado de las donaciones</h2>
          <p className="rs-sub">Cuántas hay en cada estado.</p>
          {donaciones.length === 0 ? (
            <p className="rs-sub">Sin datos todavía.</p>
          ) : (
            <>
              <div className="rs-alta">
                {estados.filter((e) => e.n > 0).map((e) => (
                  <div key={e.nombre} style={{ flex: e.n, background: e.color }} title={`${e.nombre}: ${e.n} de ${donaciones.length}`}>
                    {Math.round((e.n / donaciones.length) * 100)}%
                  </div>
                ))}
              </div>
              <div className="rs-leyenda">
                {estados.map((e) => (
                  <span key={e.nombre}>
                    <i style={{ background: e.color }} />
                    {e.nombre} ({e.n})
                  </span>
                ))}
              </div>
            </>
          )}
        </div>
        <div className="rs-card">
          <h2>Método de pago</h2>
          <p className="rs-sub">Solo confirmadas.</p>
          <Ranking datos={porMetodo} />
        </div>
      </div>

      <div className="rs-card">
        <h2>Pendientes por confirmar</h2>
        <p className="rs-sub">Revisá el pago en XpressPago o en el banco y luego confirmá o rechazá en Donaciones.</p>
                <div className="rs-scroll">
        <table className="rs-tabla">
          <thead>
            <tr>
              <th>Donante</th>
              <th className="n">Monto</th>
              <th>Método</th>
              <th>Fecha</th>
              <th>Origen</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {ultimasPendientes.length === 0 ? (
              <tr><td colSpan={6}>No hay donaciones pendientes.</td></tr>
            ) : (
              ultimasPendientes.map((d) => (
                <tr key={d.id}>
                  <td>{d.donante}</td>
                  <td className="n">{L(d.monto)}</td>
                  <td>{d.metodo}</td>
                  <td>{formatoFecha(d.fecha)}</td>
                  <td>{d.origen}</td>
                  <td><span className="rs-etq">Pendiente</span></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        </div>
      </div>
    </section>
  )
}