import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase, BUCKET_FOTOS, BUCKET_FIRMAS } from '../lib/supabase'
import { nombreServicio, nombreAfeccion } from '../lib/catalogos'
import Encabezado from '../components/Encabezado'
import ImagenPrivada from '../components/ImagenPrivada'

const PESTANAS = ['Historia', 'Sesiones', 'Fotos']

function formatearFecha(fecha) {
  return new Date(fecha).toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export default function FichaPaciente() {
  const { id } = useParams()
  const [paciente, setPaciente] = useState(null)
  const [historia, setHistoria] = useState(null)
  const [sesiones, setSesiones] = useState([])
  const [fotos, setFotos] = useState([])
  const [pestana, setPestana] = useState('Historia')
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    async function cargar() {
      const [rPaciente, rHistoria, rSesiones, rFotos] = await Promise.all([
        supabase.from('pacientes').select('*').eq('id', id).single(),
        supabase.from('historias').select('*').eq('paciente_id', id).maybeSingle(),
        supabase.from('sesiones').select('*').eq('paciente_id', id).order('fecha', { ascending: false }),
        supabase.from('fotos').select('*').eq('paciente_id', id).order('created_at', { ascending: false }),
      ])
      setPaciente(rPaciente.data)
      setHistoria(rHistoria.data)
      setSesiones(rSesiones.data ?? [])
      setFotos(rFotos.data ?? [])
      setCargando(false)
    }
    cargar()
  }, [id])

  const tieneAlergias =
    historia?.alergia_medicamentos === true || (historia?.afecciones ?? []).includes('alergias')

  const fotosPorZona = useMemo(() => {
    const grupos = {}
    for (const f of fotos) {
      const zona = f.zona || 'Sin zona'
      ;(grupos[zona] ??= []).push(f)
    }
    return grupos
  }, [fotos])

  if (cargando) {
    return (
      <div className="pb-24">
        <Encabezado titulo="Paciente" conAtras />
        <p className="text-center text-tinta/50 py-8">Cargando…</p>
      </div>
    )
  }

  if (!paciente) {
    return (
      <div className="pb-24">
        <Encabezado titulo="Paciente" conAtras />
        <p className="text-center text-tinta/50 py-8">No se encontró la paciente.</p>
      </div>
    )
  }

  const telefonoWhatsApp = (paciente.telefono ?? '').replace(/\D/g, '')

  return (
    <div className="pb-24">
      <Encabezado titulo={paciente.nombre} conAtras />

      {/* Header con foto, nombre y teléfono (tocar = WhatsApp) */}
      <div className="bg-malva text-white">
        <div className="max-w-lg mx-auto px-4 pb-4 flex items-center gap-4">
          {paciente.foto_perfil_path ? (
            <ImagenPrivada
              bucket={BUCKET_FOTOS}
              path={paciente.foto_perfil_path}
              alt={paciente.nombre}
              className="w-16 h-16 rounded-full object-cover border-2 border-white/50"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
              <span className="font-display text-2xl">{paciente.nombre.charAt(0).toUpperCase()}</span>
            </div>
          )}
          <div className="min-w-0">
            <p className="font-display text-lg truncate">{paciente.nombre}</p>
            {paciente.telefono && (
              <a
                href={`https://wa.me/57${telefonoWhatsApp}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-sm bg-white/20 rounded-full px-3 py-1.5 mt-1"
              >
                💬 {paciente.telefono}
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Alerta coral fija si hay alergias */}
      {tieneAlergias && (
        <div className="sticky top-14 z-20 bg-coral-alerta text-white">
          <div className="max-w-lg mx-auto px-4 py-2 text-sm font-bold flex items-center gap-2">
            ⚠️ Tiene alergias
            {historia?.alergia_medicamentos_detalle && `: ${historia.alergia_medicamentos_detalle}`}
          </div>
        </div>
      )}

      {/* Pestañas */}
      <div className="max-w-lg mx-auto px-4">
        <div className="grid grid-cols-3 gap-1 bg-malva-suave rounded-xl p-1 my-4">
          {PESTANAS.map((p) => (
            <button
              key={p}
              onClick={() => setPestana(p)}
              className={`min-h-[44px] rounded-lg font-semibold text-sm transition-colors ${
                pestana === p ? 'bg-white text-malva shadow-sm' : 'text-tinta/60'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        {pestana === 'Historia' && (
          <div className="space-y-4">
            {!historia && <p className="text-center text-tinta/50 py-8">Sin historia registrada.</p>}
            {historia && (
              <>
                <div className="tarjeta space-y-2">
                  <p className="font-display text-lg text-malva">Salud</p>
                  <Dato etiqueta="Alergia a medicamentos" valor={siNo(historia.alergia_medicamentos, historia.alergia_medicamentos_detalle)} alerta={historia.alergia_medicamentos} />
                  <Dato etiqueta="Reacciones a productos" valor={siNo(historia.reaccion_productos_piel, historia.reaccion_productos_detalle)} alerta={historia.reaccion_productos_piel} />
                  <Dato etiqueta="Practica deporte" valor={siNo(historia.practica_deporte, historia.deporte_detalle)} />
                  <Dato etiqueta="Ocupación" valor={historia.ocupacion || '—'} />
                </div>

                <div className="tarjeta">
                  <p className="font-display text-lg text-malva mb-2">Afecciones</p>
                  {(historia.afecciones ?? []).length === 0 ? (
                    <p className="text-tinta/60">Ninguna reportada</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {historia.afecciones.map((a) => (
                        <span key={a} className="chip chip-on !min-h-[36px] !cursor-default">
                          {a === 'otra' && historia.afeccion_otra ? historia.afeccion_otra : nombreAfeccion(a)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="tarjeta">
                  <p className="font-display text-lg text-malva mb-2">Servicios de interés</p>
                  {(historia.servicios_interes ?? []).length === 0 ? (
                    <p className="text-tinta/60">Ninguno seleccionado</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {historia.servicios_interes.map((s) => (
                        <span key={s} className="chip chip-off !min-h-[36px] !cursor-default">
                          {nombreServicio(s)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="tarjeta">
                  <p className="font-display text-lg text-malva mb-2">Consentimiento</p>
                  <p className="text-sm text-tinta/60 mb-3">
                    Firmado el {historia.fecha_firma ? formatearFecha(historia.fecha_firma) : '—'}
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    {historia.firma_cliente_path && (
                      <div>
                        <p className="text-xs font-semibold mb-1">Cliente</p>
                        <ImagenPrivada bucket={BUCKET_FIRMAS} path={historia.firma_cliente_path} alt="Firma cliente"
                          className="w-full h-20 object-contain bg-white rounded-lg border border-malva-suave" />
                      </div>
                    )}
                    {historia.firma_encargado_path && (
                      <div>
                        <p className="text-xs font-semibold mb-1">Encargada</p>
                        <ImagenPrivada bucket={BUCKET_FIRMAS} path={historia.firma_encargado_path} alt="Firma encargada"
                          className="w-full h-20 object-contain bg-white rounded-lg border border-malva-suave" />
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {pestana === 'Sesiones' && (
          <div className="space-y-4">
            <Link to={`/nueva-sesion/${paciente.id}`} className="boton-principal">
              + Nueva sesión
            </Link>
            {sesiones.length === 0 && (
              <p className="text-center text-tinta/50 py-8">Aún no hay sesiones registradas.</p>
            )}
            <ol className="relative border-l-2 border-malva-suave ml-3 space-y-4">
              {sesiones.map((s) => (
                <li key={s.id} className="ml-4">
                  <span className="absolute -left-[7px] w-3 h-3 rounded-full bg-malva mt-2" />
                  <div className="tarjeta">
                    <p className="text-xs text-tinta/50">{formatearFecha(s.fecha)}</p>
                    <p className="font-semibold">{nombreServicio(s.servicio)}</p>
                    {s.zona_tratada && <p className="text-sm">Zona: {s.zona_tratada}</p>}
                    {s.notas && <p className="text-sm text-tinta/70 mt-1">{s.notas}</p>}
                    {s.productos_usados && (
                      <p className="text-sm text-tinta/70 mt-1">Productos: {s.productos_usados}</p>
                    )}
                    {s.proxima_cita && (
                      <p className="text-sm font-semibold text-verde-ok mt-1">
                        Próxima cita: {formatearFecha(s.proxima_cita)}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}

        {pestana === 'Fotos' && (
          <div className="space-y-5">
            <Link to={`/paciente/${paciente.id}/comparar`} className="boton-secundario">
              ↔️ Comparar antes / después
            </Link>
            {fotos.length === 0 && (
              <p className="text-center text-tinta/50 py-8">
                Aún no hay fotos. Se agregan al registrar una sesión.
              </p>
            )}
            {Object.entries(fotosPorZona).map(([zona, lista]) => (
              <div key={zona}>
                <p className="font-display text-lg text-malva mb-2">{zona}</p>
                <div className="grid grid-cols-3 gap-2">
                  {lista.map((f) => (
                    <div key={f.id} className="relative">
                      <ImagenPrivada
                        bucket={BUCKET_FOTOS}
                        path={f.storage_path}
                        alt={`${f.tipo} ${zona}`}
                        className="w-full aspect-square object-cover rounded-xl"
                      />
                      <span
                        className={`absolute bottom-1 left-1 text-[10px] font-bold text-white px-1.5 py-0.5 rounded ${
                          f.tipo === 'antes' ? 'bg-tinta/70' : f.tipo === 'despues' ? 'bg-verde-ok' : 'bg-malva'
                        }`}
                      >
                        {f.tipo === 'despues' ? 'después' : f.tipo}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function siNo(valor, detalle) {
  if (valor === true) return detalle ? `Sí — ${detalle}` : 'Sí'
  if (valor === false) return 'No'
  return '—'
}

function Dato({ etiqueta, valor, alerta = false }) {
  return (
    <div className="flex justify-between gap-3 text-sm">
      <span className="text-tinta/60">{etiqueta}</span>
      <span className={`font-semibold text-right ${alerta ? 'text-coral-alerta' : ''}`}>{valor}</span>
    </div>
  )
}
