import { Navigate, Route, Routes } from 'react-router-dom'
import Donar from './landing/Donar.jsx'
import Login from './admin/Login.jsx'
import LayoutAdmin from './admin/LayoutAdmin.jsx'
import Resumen from './admin/Resumen.jsx'
import Donantes from './admin/Donantes.jsx'
import Donaciones from './admin/Donaciones.jsx'
import Campanas from './admin/Campanas.jsx'
import MetodosPago from './admin/MetodosPago.jsx'
import Recibos from './admin/Recibos.jsx'
import Usuarios from './admin/Usuarios.jsx'
import Fundacion from './admin/Fundacion.jsx'
import RutaProtegida from './admin/RutaProtegida.jsx'
import ExpedienteDonante from './admin/ExpedienteDonante.jsx'


function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/donar" replace />} />
      <Route path="/donar" element={<Donar />} />
      <Route path="/admin/login" element={<Login />} />

      <Route element={<RutaProtegida />}>
      <Route path="/admin" element={<LayoutAdmin />}>
        <Route index element={<Resumen />} />
        <Route path="donantes" element={<Donantes />} />
        <Route path="donaciones" element={<Donaciones />} />
        <Route path="campanas" element={<Campanas />} />
        <Route path="recibos" element={<Recibos />} />
        <Route path="usuarios" element={<Usuarios />} />
        <Route path="donantes" element={<Donantes />} />
        <Route path="donantes/:id" element={<ExpedienteDonante />} /> //ruta para ver el expediente de un donante
        <Route element={<RutaProtegida soloAdmin />}>
          <Route path="metodos-pago" element={<MetodosPago />} />
          <Route path="usuarios" element={<Usuarios />} />
          <Route path="fundacion" element={<Fundacion />} />
        </Route>
      </Route>
      </Route>
    </Routes>
  )
}

export default App
