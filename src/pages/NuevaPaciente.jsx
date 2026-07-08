import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase, BUCKET_FIRMAS } from '../lib/supabase'
import { subirFotoPaciente, dataUrlABlob } from '../lib/fotos'
import { AFECCIONES, SERVICIOS, MANIFIESTO_LEGAL } from '../lib/catalogos'
import Encabezado from '../components/Encabezado'
import BarraProgreso from '../components/BarraProgreso'
import ToggleCorazones from '../components/ToggleCorazones'
import ChipsSelector from '../components/ChipsSelector'
import FirmaPad from '../components/FirmaPad'

const CLAVE_BORRADOR = 'satis_borrador_paciente'

const inicial = {
  // Paso 1 · Datos
  nombre: '',
  telefono: '',
  correo: '',
  direccion: '',
  // Paso 2 · Salud
  alergia_medicamentos: null,
  alergia_medicamentos_detalle: '',
  reaccion_productos_piel: null,
  reaccion_productos_detalle: '',
  practica_deporte: null,
  deporte_detalle: '',
  ocupacion: '',
  afecciones: [],
  afeccion_otra: '',
  // Paso 3 · Servicios
  servicios_interes: [],
}

export default function NuevaPaciente() {
  const navigate = useNavigate()
  const [paso, setPaso] = useState(1)
  const [datos, setDatos] = useState(() => {
    try {
      const guardado = localStorage.getItem(CLAVE_BORRADOR)
      return guardado ? { ...inicial, ...JSON.parse(guardado) } : inicial
    } catch {
      return inicial
    }
  })
  const [fotoPerfil, setFotoPerfil] = useState(null)
  const [firmaCliente, setFirmaCliente] = useState(null)
  const [firmaEncargado, setFirmaEncargado] = useState(null)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const inputFotoRef = useRef(null)

  // Autoguardado del borrador en cada cambio (las firmas y la foto no se serializan)
  useEffect(() => {
    localStorage.setItem(CLAVE_BORRADOR, JSON.stringify(datos))
  }, [datos])

  function campo(nombre, valor) {
    setDatos((d) => ({ ...d, [nombre]: valor }))
  }

  const paso1Valido = datos.nombre.trim().length > 1
  const paso3Valido = firmaCliente && firmaEncargado

  async function guardar() {
    setError('')
    setGuardando(true)
    try {
      const { data: sesionAuth } = await supabase.auth.getUser()

      // 1. Crear la paciente
      const { data: paciente, error: errPaciente } = await supabase
        .from('pacientes')
        .insert({
          nombre: datos.nombre.trim(),
          telefono: datos.telefono.trim() || null,
          correo: datos.correo.trim() || null,
          direccion: datos.direccion.trim() || null,
          created_by: sesionAuth?.user?.id ?? null,
        })
        .select()
        .single()
      if (errPaciente) throw errPaciente

      // 2. Foto de perfil (opcional)
      if (fotoPerfil) {
        const path = await subirFotoPaciente(paciente.id, fotoPerfil)
        await supabase.from('pacientes').update({ foto_perfil_path: path }).eq('id', paciente.id)
      }

      // 3. Firmas al bucket privado
      async function subirFirma(dataUrl, sufijo) {
        const path = `${paciente.id}/${sufijo}-${Date.now()}.png`
        const { error: errFirma } = await supabase.storage
          .from(BUCKET_FIRMAS)
          .upload(path, dataUrlABlob(dataUrl), { contentType: 'image/png' })
        if (errFirma) throw errFirma
        return path
      }
      const firmaClientePath = await subirFirma(firmaCliente, 'cliente')
      const firmaEncargadoPath = await subirFirma(firmaEncargado, 'encargado')

      // 4. Historia clínica
      const { error: errHistoria } = await supabase.from('historias').insert({
        paciente_id: paciente.id,
        alergia_medicamentos: datos.alergia_medicamentos,
        alergia_medicamentos_detalle: datos.alergia_medicamentos ? datos.alergia_medicamentos_detalle.trim() || null : null,
        reaccion_productos_piel: datos.reaccion_productos_piel,
        reaccion_productos_detalle: datos.reaccion_productos_piel ? datos.reaccion_productos_detalle.trim() || null : null,
        practica_deporte: datos.practica_deporte,
        deporte_detalle: datos.practica_deporte ? datos.deporte_detalle.trim() || null : null,
        ocupacion: datos.ocupacion.trim() || null,
        afecciones: datos.afecciones,
        afeccion_otra: datos.afecciones.includes('otra') ? datos.afeccion_otra.trim() || null : null,
        servicios_interes: datos.servicios_interes,
        firma_cliente_path: firmaClientePath,
        firma_encargado_path: firmaEncargadoPath,
        fecha_firma: new Date().toISOString(),
      })
      if (errHistoria) throw errHistoria

      localStorage.removeItem(CLAVE_BORRADOR)
      navigate(`/paciente/${paciente.id}`, { replace: true })
    } catch (e) {
      console.error(e)
      setError('No se pudo guardar. Revisa la conexión e intenta de nuevo.')
      setGuardando(false)
    }
  }

  const titulos = { 1: 'Datos personales', 2: 'Estado de salud', 3: 'Servicios y firma' }

  return (
    <div className="pb-28">
      <Encabezado titulo={`Nueva paciente · ${titulos[paso]}`} conAtras />
      <div className="max-w-lg mx-auto px-4">
        <BarraProgreso paso={paso} total={3} />

        {paso === 1 && (
          <div className="space-y-4">
            <div>
              <label htmlFor="nombre" className="etiqueta">Nombre completo *</label>
              <input id="nombre" className="campo" value={datos.nombre} autoComplete="name"
                onChange={(e) => campo('nombre', e.target.value)} placeholder="Nombre y apellidos" />
            </div>
            <div>
              <label htmlFor="telefono" className="etiqueta">Teléfono</label>
              <input id="telefono" type="tel" className="campo" value={datos.telefono} autoComplete="tel"
                onChange={(e) => campo('telefono', e.target.value)} placeholder="300 123 4567" />
            </div>
            <div>
              <label htmlFor="correo" className="etiqueta">Correo</label>
              <input id="correo" type="email" className="campo" value={datos.correo} autoComplete="email"
                onChange={(e) => campo('correo', e.target.value)} placeholder="correo@ejemplo.com" />
            </div>
            <div>
              <label htmlFor="direccion" className="etiqueta">Dirección</label>
              <input id="direccion" className="campo" value={datos.direccion}
                onChange={(e) => campo('direccion', e.target.value)} placeholder="Calle, número, barrio" />
            </div>
            <div>
              <span className="etiqueta">Foto (opcional)</span>
              <input
                ref={inputFotoRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => setFotoPerfil(e.target.files?.[0] ?? null)}
              />
              <button type="button" onClick={() => inputFotoRef.current?.click()} className="boton-secundario">
                📷 {fotoPerfil ? `Foto lista: ${fotoPerfil.name}` : 'Tomar foto'}
              </button>
            </div>
            <button className="boton-principal" disabled={!paso1Valido} onClick={() => setPaso(2)}>
              Siguiente
            </button>
          </div>
        )}

        {paso === 2 && (
          <div className="space-y-4">
            <ToggleCorazones
              pregunta="¿Es alérgica a algún medicamento?"
              valor={datos.alergia_medicamentos}
              onChange={(v) => campo('alergia_medicamentos', v)}
            />
            {datos.alergia_medicamentos === true && (
              <input className="campo" placeholder="¿A cuál medicamento?" value={datos.alergia_medicamentos_detalle}
                onChange={(e) => campo('alergia_medicamentos_detalle', e.target.value)} />
            )}

            <ToggleCorazones
              pregunta="¿Ha tenido reacciones a productos en la piel?"
              valor={datos.reaccion_productos_piel}
              onChange={(v) => campo('reaccion_productos_piel', v)}
            />
            {datos.reaccion_productos_piel === true && (
              <input className="campo" placeholder="¿Cuál producto o reacción?" value={datos.reaccion_productos_detalle}
                onChange={(e) => campo('reaccion_productos_detalle', e.target.value)} />
            )}

            <ToggleCorazones
              pregunta="¿Practica algún deporte?"
              valor={datos.practica_deporte}
              onChange={(v) => campo('practica_deporte', v)}
            />
            {datos.practica_deporte === true && (
              <input className="campo" placeholder="¿Cuál deporte?" value={datos.deporte_detalle}
                onChange={(e) => campo('deporte_detalle', e.target.value)} />
            )}

            <div>
              <label htmlFor="ocupacion" className="etiqueta">Ocupación</label>
              <input id="ocupacion" className="campo" value={datos.ocupacion}
                onChange={(e) => campo('ocupacion', e.target.value)} placeholder="¿A qué se dedica?" />
            </div>

            <div className="tarjeta">
              <p className="font-semibold mb-3">¿Presenta alguna de estas afecciones?</p>
              <ChipsSelector
                opciones={AFECCIONES}
                seleccion={datos.afecciones}
                onChange={(v) => campo('afecciones', v)}
              />
              {datos.afecciones.includes('otra') && (
                <input className="campo mt-3" placeholder="¿Cuál otra afección?" value={datos.afeccion_otra}
                  onChange={(e) => campo('afeccion_otra', e.target.value)} />
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button className="boton-secundario" onClick={() => setPaso(1)}>Atrás</button>
              <button className="boton-principal" onClick={() => setPaso(3)}>Siguiente</button>
            </div>
          </div>
        )}

        {paso === 3 && (
          <div className="space-y-4">
            {Object.entries(SERVICIOS).map(([cat, { nombre, items }]) => (
              <div key={cat} className="tarjeta">
                <p className="font-display text-lg text-malva mb-3">{nombre}</p>
                <ChipsSelector
                  opciones={Object.entries(items).map(([id, n]) => ({ id: `${cat}:${id}`, nombre: n }))}
                  seleccion={datos.servicios_interes}
                  onChange={(v) => campo('servicios_interes', v)}
                />
              </div>
            ))}

            <div className="tarjeta bg-malva-suave/40">
              <p className="text-sm whitespace-pre-line leading-relaxed">{MANIFIESTO_LEGAL}</p>
            </div>

            <FirmaPad titulo="Firma de la cliente" onChange={setFirmaCliente} />
            <FirmaPad titulo="Firma de la encargada" onChange={setFirmaEncargado} />

            {error && <p className="text-coral-alerta font-semibold text-sm text-center">{error}</p>}

            <div className="grid grid-cols-2 gap-3">
              <button className="boton-secundario" onClick={() => setPaso(2)} disabled={guardando}>
                Atrás
              </button>
              <button className="boton-principal" onClick={guardar} disabled={!paso3Valido || guardando}>
                {guardando ? 'Guardando…' : 'Guardar'}
              </button>
            </div>
            {!paso3Valido && (
              <p className="text-center text-sm text-tinta/50">Faltan las dos firmas para guardar</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
