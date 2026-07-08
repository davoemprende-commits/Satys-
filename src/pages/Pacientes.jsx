import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase, BUCKET_FOTOS } from '../lib/supabase'
import { nombreServicio } from '../lib/catalogos'
import Encabezado from '../components/Encabezado'
import ImagenPrivada from '../components/ImagenPrivada'

function CorazonAlerta() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" fill="#D98880" aria-label="Tiene alergias">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  )
}

export default function Pacientes() {
  const [pacientes, setPacientes] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    async function cargar() {
      // Pacientes con su historia (alergias) y última sesión
      const { data } = await supabase
        .from('pacientes')
        .select(
          'id, nombre, telefono, foto_perfil_path, historias(alergia_medicamentos, afecciones), sesiones(servicio, fecha)'
        )
        .order('created_at', { ascending: false })
      setPacientes(data ?? [])
      setCargando(false)
    }
    cargar()
  }, [])

  const filtro = busqueda.trim().toLowerCase()
  const visibles = filtro
    ? pacientes.filter(
        (p) =>
          p.nombre.toLowerCase().includes(filtro) ||
          (p.telefono ?? '').replace(/\s/g, '').includes(filtro.replace(/\s/g, ''))
      )
    : pacientes

  return (
    <div className="pb-24">
      <Encabezado titulo="Pacientes" />
      <div className="max-w-lg mx-auto px-4">
        <div className="sticky top-14 z-20 bg-crema py-3">
          <input
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre o teléfono…"
            className="campo"
          />
        </div>

        {cargando && <p className="text-center text-tinta/50 py-8">Cargando…</p>}

        {!cargando && visibles.length === 0 && (
          <p className="text-center text-tinta/50 py-8">
            {filtro ? 'Sin resultados' : 'Aún no hay pacientes. Toca + para crear la primera.'}
          </p>
        )}

        <ul className="space-y-3">
          {visibles.map((p) => {
            const historia = Array.isArray(p.historias) ? p.historias[0] : p.historias
            const tieneAlergias =
              historia?.alergia_medicamentos === true ||
              (historia?.afecciones ?? []).includes('alergias')
            const ultima = (p.sesiones ?? [])
              .slice()
              .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))[0]
            return (
              <li key={p.id}>
                <Link to={`/paciente/${p.id}`} className="tarjeta flex items-center gap-3 active:bg-malva-suave/40">
                  {p.foto_perfil_path ? (
                    <ImagenPrivada
                      bucket={BUCKET_FOTOS}
                      path={p.foto_perfil_path}
                      alt={p.nombre}
                      className="w-12 h-12 rounded-full object-cover shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-malva-suave flex items-center justify-center shrink-0">
                      <span className="font-display text-lg text-malva">
                        {p.nombre.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate flex items-center gap-1.5">
                      {p.nombre}
                      {tieneAlergias && <CorazonAlerta />}
                    </p>
                    <p className="text-sm text-tinta/60 truncate">
                      {ultima
                        ? `${nombreServicio(ultima.servicio)} · ${new Date(ultima.fecha).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })}`
                        : 'Sin sesiones aún'}
                    </p>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>

      <Link
        to="/nueva-paciente"
        aria-label="Nueva paciente"
        className="fixed bottom-20 right-4 w-14 h-14 rounded-full bg-malva text-white shadow-lg flex items-center justify-center z-40 active:scale-95 transition-transform"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-7 h-7">
          <path d="M12 5v14M5 12h14" strokeLinecap="round" />
        </svg>
      </Link>
    </div>
  )
}
