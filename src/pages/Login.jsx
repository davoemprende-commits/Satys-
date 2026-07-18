import { useState } from 'react'
import { supabase, supabaseConfigurado, supabaseUrl, supabaseUrlValida } from '../lib/supabase'

function mensajeError(err) {
  const m = (err?.message || '').toLowerCase()
  if (m.includes('email not confirmed')) {
    return 'El correo aún no está confirmado. En Supabase: Authentication → Users → menú ⋯ del usuario → Confirm email.'
  }
  if (m.includes('invalid login credentials')) {
    return 'Correo o contraseña incorrectos.'
  }
  if (m.includes('fetch') || m.includes('network') || err?.status === 0) {
    return 'No se pudo conectar con la base de datos. Revisa la conexión a internet o las variables de Supabase en Netlify.'
  }
  if (m.includes('rate limit') || m.includes('too many')) {
    return 'Demasiados intentos seguidos. Espera un minuto y vuelve a intentar.'
  }
  return `No se pudo ingresar: ${err?.message || 'error desconocido'}`
}

export default function Login() {
  const [correo, setCorreo] = useState('')
  const [clave, setClave] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  async function entrar(e) {
    e.preventDefault()
    setError('')
    setCargando(true)
    const { error: err } = await supabase.auth.signInWithPassword({
      email: correo.trim(),
      password: clave,
    })
    setCargando(false)
    if (err) setError(mensajeError(err))
  }

  return (
    <div className="min-h-dvh flex flex-col justify-center px-6 max-w-sm mx-auto">
      <div className="text-center mb-8">
        <div className="w-24 h-24 mx-auto rounded-full bg-malva-suave flex items-center justify-center mb-4">
          <span className="font-display text-4xl text-malva">S</span>
        </div>
        <h1 className="font-display text-3xl text-malva">Sati's</h1>
        <p className="text-tinta/60 mt-1">Historias clínicas estéticas</p>
      </div>

      {!supabaseConfigurado && (
        <p className="mb-4 text-sm text-center font-semibold text-coral-alerta bg-coral-alerta/10 rounded-xl p-3">
          Falta configurar la conexión a Supabase (VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY).
        </p>
      )}
      {supabaseConfigurado && !supabaseUrlValida && (
        <div className="mb-4 text-sm font-semibold text-coral-alerta bg-coral-alerta/10 rounded-xl p-3 space-y-1">
          <p>⚠️ La dirección de la base de datos configurada en Netlify no es de Supabase:</p>
          <p className="font-mono text-xs break-all bg-white rounded p-2">{supabaseUrl}</p>
          <p>
            Debe ser el <b>Project URL</b> de Supabase (termina en <b>.supabase.co</b>). Corrige la
            variable VITE_SUPABASE_URL en Netlify y vuelve a desplegar.
          </p>
        </div>
      )}
      {supabaseConfigurado && supabaseUrlValida && (
        <p className="mb-4 text-xs text-center font-semibold text-verde-ok">
          ✓ Conectado a la base de datos
        </p>
      )}

      <form onSubmit={entrar} className="space-y-4">
        <div>
          <label htmlFor="correo" className="etiqueta">Correo</label>
          <input
            id="correo"
            type="email"
            autoComplete="email"
            required
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            className="campo"
            placeholder="tu@correo.com"
          />
        </div>
        <div>
          <label htmlFor="clave" className="etiqueta">Contraseña</label>
          <input
            id="clave"
            type="password"
            autoComplete="current-password"
            required
            value={clave}
            onChange={(e) => setClave(e.target.value)}
            className="campo"
            placeholder="••••••••"
          />
        </div>
        {error && (
          <p className="text-coral-alerta font-semibold text-sm text-center">{error}</p>
        )}
        <button type="submit" disabled={cargando} className="boton-principal">
          {cargando ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </div>
  )
}
