import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import EtiquetaEstado from './EtiquetaEstado.jsx'
import VisorComprobante from './VisorComprobante.jsx'
import { obtenerDonante } from './services/donantesService.js'
import { formatoLempiras } from './utils/formato.js'

export default function ExpedienteDonante() {
  const { id } = useParams()
  const [donante, setDonante] = useState(null)
  const [error, setError] = useState('')
  const [verComprobante, setVerComprobante] = useState(null)

  useEffect(() => {
    obtenerDonante(id)
      .then(setDonante)
      .catch((err) =>
        setError(err.status === 404 ? 'Donante no encontrado.' : 'No se pudo cargar el expediente.')
      )
  }, [id])

  if (error) {
    return (
      <section>
        <p className="error">{error}</p>
        <Link to="/admin/donantes">Volver a donantes</Link>
      </section>
    )
  }
  if (!donante) return <p>Cargando expediente...</p>

  const confirmadas = donante.historial.filter((h) => h.estado === 'Confirmada')
  const totalConfirmado = confirmadas.reduce((suma, h) => suma + h.monto, 0)

  const datos = [
    ['Tipo', donante.tipo],
    ['Correo', donante.correo],
    ['Teléfono', donante.telefono || '—'],
    ['Ciudad', donante.ciudad || '—'],
    ['Dirección', donante.direccion || '—'],
    ['Documento', donante.numeroDocumento ? `${donante.tipoDocumento}: ${donante.numeroDocumento}` : '—'],
    ['Registrado', donante.registro],
  ]

  return (
    <section>
      <div className="encabezado">
        <h1>{donante.nombre}</h1>
        <div className="acciones">
          <Link to="/admin/donantes" className="boton-secundario">Volver</Link>
        </div>
      </div>

      <div className="tabla-contenedor" style={{ padding: '16px', marginBottom: '16px' }}>
        <dl>
          {datos.map(([etiqueta, valor]) => (
            <div key={etiqueta} className="campo">
              <dt>{etiqueta}</dt>
              <dd>{valor}</dd>
            </div>
          ))}
        </dl>
        {donante.notas && <p>{donante.notas}</p>}
      </div>

      <p>
        {donante.historial.length} donaciones, {confirmadas.length} confirmadas. Total confirmado:{' '}
        <strong>{formatoLempiras(totalConfirmado)}</strong>
      </p>

      <div className="tabla-contenedor">
        <table>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Monto</th>
              <th>Estado</th>
              <th>Referencia</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {donante.historial.length === 0 ? (
              <tr>
                <td colSpan={5} className="vacio">Este donante aún no tiene donaciones.</td>
              </tr>
            ) : (
              donante.historial.map((h) => (
                <tr key={h.id}>
                  <td>{h.fecha}</td>
                  <td>{formatoLempiras(h.monto)}</td>
                  <td><EtiquetaEstado estado={h.estado} /></td>
                  <td>{h.referencia || '—'}</td>
                  <td>
                    {h.tieneComprobante ? (
                      <button
                        type="button"
                        className="boton-secundario"
                        onClick={() => setVerComprobante({ id: h.id, donante: donante.nombre })}
                      >
                        Ver comprobante
                      </button>
                    ) : '—'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {verComprobante && (
        <VisorComprobante donacion={verComprobante} onCerrar={() => setVerComprobante(null)} />
      )}
    </section>
  )
}