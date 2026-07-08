import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import NavInferior from './components/NavInferior'
import Login from './pages/Login'
import Pacientes from './pages/Pacientes'
import NuevaPaciente from './pages/NuevaPaciente'
import FichaPaciente from './pages/FichaPaciente'
import NuevaSesion from './pages/NuevaSesion'
import Agenda from './pages/Agenda'
import Comparador from './pages/Comparador'

export default function App() {
  const { sesion, cargando } = useAuth()

  if (cargando) {
    return (
      <div className="min-h-dvh flex items-center justify-center">
        <span className="font-display text-2xl text-malva animate-pulse">Sati's</span>
      </div>
    )
  }

  if (!sesion) return <Login />

  return (
    <>
      <Routes>
        <Route path="/" element={<Pacientes />} />
        <Route path="/nueva-paciente" element={<NuevaPaciente />} />
        <Route path="/paciente/:id" element={<FichaPaciente />} />
        <Route path="/paciente/:id/comparar" element={<Comparador />} />
        <Route path="/nueva-sesion" element={<NuevaSesion />} />
        <Route path="/nueva-sesion/:pacienteId" element={<NuevaSesion />} />
        <Route path="/agenda" element={<Agenda />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <NavInferior />
    </>
  )
}
