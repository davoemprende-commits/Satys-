import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { nombreServicio } from '../lib/catalogos'
import Encabezado from '../components/Encabezado'

function esHoy(fecha) {
  return fecha === new Date().toISOString().slice(0, 10)
}

export default function Agenda() {
  const [citas, setCitas] = useState([])
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    async function cargar() {
      const hoy = new Date().toISOString().slice(0, 10)
      const { data } = await supabase
        .from('sesiones')
        .select('id, proxima_cita, servicio, zona_tratada, pacientes(id, nombre, telefono)')
        .gte('proxima_cita', hoy)
        .order('proxima_cita', { ascending: true })
      setCitas(data ?? [])
      setCargando(false)
    }
    cargar()
  }, [])

  async function cerrarSesion() {
    await supabase.auth.signOut()
  }

  // Agrupar por fecha
  const porFecha = {}
  for (const c of citas) {
    ;(porFecha[c.proxima_cita] ??= []).push(c)
  }

  return (
    <div className="pb-24">
      <Encabezado
        titulo="Agenda"
        accion={
          <button onClick={cerrarSesion} className="text-sm font-semibold bg-white/20 rounded-full px-3 py-2">
            Salir
          </button>
        }
      />
      <div className="max-w-lg mx-auto px-4 pt-4 space-y-5">
        {cargando && <p className="text-center text-tinta/50 py-8">Cargando…</p>}
        {!cargando && citas.length === 0 && (
          <p className="text-center text-tinta/50 py-8">
            No hay próximas citas. Se agendan al guardar una sesión.
          </p>
        )}
        {Object.entries(porFecha).map(([fecha, lista]) => (
          <div key={fecha}>
            <p className={`font-display text-lg mb-2 ${esHoy(fecha) ? 'text-verde-ok' : 'text-malva'}`}>
              {esHoy(fecha)
                ? 'Hoy'
                : new Date(fecha + 'T12:00:00').toLocaleDateString('es-CO', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                  })}
            </p>
            <ul className="space-y-3">
              {lista.map((c) => (
                <li key={c.id}>
                  <Link to={`/paciente/${c.pacientes?.id}`} className="tarjeta flex items-center gap-3 active:bg-malva-suave/40">
                    <div className="w-11 h-11 rounded-full bg-malva-suave flex items-center justify-center shrink-0">
                      <span className="font-display text-malva">
                        {c.pacientes?.nombre?.charAt(0).toUpperCase() ?? '?'}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{c.pacientes?.nombre}</p>
                      <p className="text-sm text-tinta/60 truncate">
                        {nombreServicio(c.servicio)}
                        {c.zona_tratada ? ` · ${c.zona_tratada}` : ''}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}
