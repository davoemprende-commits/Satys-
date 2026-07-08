import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { subirFotoPaciente } from '../lib/fotos'
import { listaServicios } from '../lib/catalogos'
import Encabezado from '../components/Encabezado'

const servicios = listaServicios()

export default function NuevaSesion() {
  const { pacienteId } = useParams()
  const navigate = useNavigate()
  const [pacientes, setPacientes] = useState([])
  const [pacienteSel, setPacienteSel] = useState(pacienteId ?? '')
  const [servicio, setServicio] = useState('')
  const [zona, setZona] = useState('')
  const [notas, setNotas] = useState('')
  const [productos, setProductos] = useState('')
  const [proximaCita, setProximaCita] = useState('')
  const [archivos, setArchivos] = useState([])
  const [tipoFoto, setTipoFoto] = useState('antes')
  const [guardando, setGuardando] = useState(false)
  const [progreso, setProgreso] = useState('')
  const [error, setError] = useState('')
  const inputFotosRef = useRef(null)

  useEffect(() => {
    supabase
      .from('pacientes')
      .select('id, nombre')
      .order('nombre')
      .then(({ data }) => setPacientes(data ?? []))
  }, [])

  function agregarFotos(e) {
    const nuevos = Array.from(e.target.files ?? []).map((archivo) => ({ archivo, tipo: tipoFoto }))
    setArchivos((prev) => [...prev, ...nuevos])
    e.target.value = ''
  }

  async function guardar() {
    setError('')
    setGuardando(true)
    try {
      const { data: auth } = await supabase.auth.getUser()

      const { data: sesion, error: errSesion } = await supabase
        .from('sesiones')
        .insert({
          paciente_id: pacienteSel,
          servicio,
          zona_tratada: zona.trim() || null,
          notas: notas.trim() || null,
          productos_usados: productos.trim() || null,
          proxima_cita: proximaCita || null,
          profesional_id: auth?.user?.id ?? null,
        })
        .select()
        .single()
      if (errSesion) throw errSesion

      // Subir fotos con estado de carga visible
      for (let i = 0; i < archivos.length; i++) {
        setProgreso(`Subiendo ${i + 1} de ${archivos.length} fotos…`)
        const path = await subirFotoPaciente(pacienteSel, archivos[i].archivo)
        const { error: errFoto } = await supabase.from('fotos').insert({
          paciente_id: pacienteSel,
          sesion_id: sesion.id,
          tipo: archivos[i].tipo,
          zona: zona.trim() || null,
          storage_path: path,
        })
        if (errFoto) throw errFoto
      }

      navigate(`/paciente/${pacienteSel}`, { replace: true })
    } catch (e) {
      console.error(e)
      setError('No se pudo guardar la sesión. Intenta de nuevo.')
      setGuardando(false)
      setProgreso('')
    }
  }

  const valido = pacienteSel && servicio

  return (
    <div className="pb-28">
      <Encabezado titulo="Nueva sesión" conAtras={Boolean(pacienteId)} />
      <div className="max-w-lg mx-auto px-4 pt-4 space-y-4">
        <div>
          <label htmlFor="paciente" className="etiqueta">Paciente *</label>
          <select
            id="paciente"
            className="campo"
            value={pacienteSel}
            onChange={(e) => setPacienteSel(e.target.value)}
            disabled={Boolean(pacienteId)}
          >
            <option value="">Seleccionar paciente…</option>
            {pacientes.map((p) => (
              <option key={p.id} value={p.id}>{p.nombre}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="servicio" className="etiqueta">Servicio *</label>
          <select id="servicio" className="campo" value={servicio} onChange={(e) => setServicio(e.target.value)}>
            <option value="">Seleccionar servicio…</option>
            {servicios.map((s) => (
              <option key={s.clave} value={s.clave}>
                {s.nombre} · {s.categoria}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="zona" className="etiqueta">Zona tratada</label>
          <input id="zona" className="campo" value={zona} onChange={(e) => setZona(e.target.value)}
            placeholder="Ej: abdomen, rostro, piernas…" />
        </div>

        <div>
          <label htmlFor="notas" className="etiqueta">Notas</label>
          <textarea id="notas" className="campo min-h-[90px]" value={notas} onChange={(e) => setNotas(e.target.value)}
            placeholder="Observaciones de la sesión…" />
        </div>

        <div>
          <label htmlFor="productos" className="etiqueta">Productos usados</label>
          <input id="productos" className="campo" value={productos} onChange={(e) => setProductos(e.target.value)}
            placeholder="Ej: sérum vitamina C, ácido hialurónico…" />
        </div>

        <div className="tarjeta">
          <p className="font-semibold mb-2">Fotos de la sesión</p>
          <div className="grid grid-cols-3 gap-2 mb-3">
            {['antes', 'despues', 'evolucion'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTipoFoto(t)}
                className={`chip justify-center ${tipoFoto === t ? 'chip-on' : 'chip-off'}`}
              >
                {t === 'despues' ? 'Después' : t === 'evolucion' ? 'Evolución' : 'Antes'}
              </button>
            ))}
          </div>
          <input
            ref={inputFotosRef}
            type="file"
            accept="image/*"
            capture="environment"
            multiple
            className="hidden"
            onChange={agregarFotos}
          />
          <button type="button" onClick={() => inputFotosRef.current?.click()} className="boton-secundario">
            📷 Tomar fotos ({tipoFoto === 'despues' ? 'después' : tipoFoto})
          </button>
          {archivos.length > 0 && (
            <ul className="mt-3 space-y-1">
              {archivos.map((f, i) => (
                <li key={i} className="flex items-center justify-between text-sm bg-crema rounded-lg px-3 py-2">
                  <span className="truncate">
                    {f.tipo === 'despues' ? 'Después' : f.tipo === 'evolucion' ? 'Evolución' : 'Antes'} · foto {i + 1}
                  </span>
                  <button
                    type="button"
                    className="text-coral-alerta font-bold px-2 py-1"
                    onClick={() => setArchivos((prev) => prev.filter((_, j) => j !== i))}
                  >
                    Quitar
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <label htmlFor="proxima" className="etiqueta">Próxima cita</label>
          <input id="proxima" type="date" className="campo" value={proximaCita}
            min={new Date().toISOString().slice(0, 10)}
            onChange={(e) => setProximaCita(e.target.value)} />
        </div>

        {progreso && <p className="text-center font-semibold text-malva">{progreso}</p>}
        {error && <p className="text-center font-semibold text-coral-alerta text-sm">{error}</p>}

        <button className="boton-principal" disabled={!valido || guardando} onClick={guardar}>
          {guardando ? (progreso || 'Guardando…') : 'Guardar sesión'}
        </button>
      </div>
    </div>
  )
}
