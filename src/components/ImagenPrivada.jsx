import { useEffect, useState } from 'react'
import { urlFirmada } from '../lib/supabase'

/** Muestra una imagen de un bucket privado resolviendo su signed URL (1 hora). */
export default function ImagenPrivada({ bucket, path, alt = '', className = '', onClick }) {
  const [url, setUrl] = useState(null)

  useEffect(() => {
    let vigente = true
    urlFirmada(bucket, path).then((u) => {
      if (vigente) setUrl(u)
    })
    return () => {
      vigente = false
    }
  }, [bucket, path])

  if (!url) {
    return <div className={`bg-malva-suave animate-pulse ${className}`} onClick={onClick} />
  }
  return <img src={url} alt={alt} className={className} onClick={onClick} loading="lazy" />
}
