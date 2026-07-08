import { supabase, BUCKET_FOTOS } from './supabase'

/** Comprime en el cliente: máx 1200px, calidad 0.8 (~200-400KB). */
export async function comprimirFoto(archivo) {
  // Import dinámico: el compresor solo se descarga cuando se toma una foto
  const { default: imageCompression } = await import('browser-image-compression')
  return imageCompression(archivo, {
    maxWidthOrHeight: 1200,
    initialQuality: 0.8,
    maxSizeMB: 0.4,
    useWebWorker: true,
    fileType: 'image/jpeg',
  })
}

/** Sube una foto comprimida a fotos-pacientes/{paciente_id}/{uuid}.jpg y devuelve el path. */
export async function subirFotoPaciente(pacienteId, archivo) {
  const comprimida = await comprimirFoto(archivo)
  const path = `${pacienteId}/${crypto.randomUUID()}.jpg`
  const { error } = await supabase.storage
    .from(BUCKET_FOTOS)
    .upload(path, comprimida, { contentType: 'image/jpeg' })
  if (error) throw error
  return path
}

/** Convierte un dataURL (firma en canvas) a Blob para subirlo. */
export function dataUrlABlob(dataUrl) {
  const [meta, base64] = dataUrl.split(',')
  const mime = meta.match(/:(.*?);/)[1]
  const bin = atob(base64)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return new Blob([bytes], { type: mime })
}
