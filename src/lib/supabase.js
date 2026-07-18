import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabaseUrl = url || ''
export const supabaseConfigurado = Boolean(url && anonKey)
// La dirección real de Supabase siempre tiene la forma https://xxxx.supabase.co
export const supabaseUrlValida = /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url || '')
if (!supabaseConfigurado) {
  console.warn('Faltan VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY (ver .env.example)')
}

export const supabase = createClient(
  url || 'https://sin-configurar.supabase.co',
  anonKey || 'sin-configurar',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  }
)

export const BUCKET_FOTOS = 'fotos-pacientes'
export const BUCKET_FIRMAS = 'firmas'

/** URL firmada de 1 hora para un archivo de un bucket privado. */
export async function urlFirmada(bucket, path) {
  if (!path) return null
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, 3600)
  if (error) return null
  return data.signedUrl
}
