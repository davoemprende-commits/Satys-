import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { supabase, urlFirmada, BUCKET_FOTOS } from '../lib/supabase'
import Encabezado from '../components/Encabezado'
import ImagenPrivada from '../components/ImagenPrivada'

function fechaCorta(fecha) {
  return new Date(fecha).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function Comparador() {
  const { id } = useParams()
  const [fotos, setFotos] = useState([])
  const [zona, setZona] = useState('')
  const [seleccion, setSeleccion] = useState([]) // [fotoAntes, fotoDespues]
  const [posicion, setPosicion] = useState(50)
  const [urls, setUrls] = useState(null) // { antes, despues }
  const [compartiendo, setCompartiendo] = useState(false)

  useEffect(() => {
    supabase
      .from('fotos')
      .select('*')
      .eq('paciente_id', id)
      .order('created_at', { ascending: true })
      .then(({ data }) => setFotos(data ?? []))
  }, [id])

  const zonas = useMemo(() => [...new Set(fotos.map((f) => f.zona || 'Sin zona'))], [fotos])
  const fotosZona = fotos.filter((f) => (f.zona || 'Sin zona') === zona)

  // Ordenar la selección: la más antigua a la izquierda
  const [fotoA, fotoB] = useMemo(() => {
    if (seleccion.length !== 2) return [null, null]
    return [...seleccion].sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
  }, [seleccion])

  useEffect(() => {
    if (!fotoA || !fotoB) {
      setUrls(null)
      return
    }
    Promise.all([
      urlFirmada(BUCKET_FOTOS, fotoA.storage_path),
      urlFirmada(BUCKET_FOTOS, fotoB.storage_path),
    ]).then(([antes, despues]) => setUrls({ antes, despues }))
  }, [fotoA, fotoB])

  function alternarFoto(foto) {
    setSeleccion((prev) => {
      if (prev.some((f) => f.id === foto.id)) return prev.filter((f) => f.id !== foto.id)
      if (prev.length >= 2) return [prev[1], foto]
      return [...prev, foto]
    })
  }

  async function compartir() {
    if (!urls) return
    setCompartiendo(true)
    try {
      const [imgA, imgB] = await Promise.all([cargarImagen(urls.antes), cargarImagen(urls.despues)])

      // Imagen combinada lado a lado con fechas y marca de agua de Sati's
      const alto = 900
      const anchoA = Math.round((imgA.width / imgA.height) * alto)
      const anchoB = Math.round((imgB.width / imgB.height) * alto)
      const canvas = document.createElement('canvas')
      canvas.width = anchoA + anchoB
      canvas.height = alto + 90
      const ctx = canvas.getContext('2d')

      ctx.fillStyle = '#FBF7F9'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(imgA, 0, 0, anchoA, alto)
      ctx.drawImage(imgB, anchoA, 0, anchoB, alto)

      // Línea divisoria
      ctx.fillStyle = '#FFFFFF'
      ctx.fillRect(anchoA - 2, 0, 4, alto)

      // Etiquetas con fecha
      ctx.font = 'bold 30px Karla, sans-serif'
      etiqueta(ctx, `ANTES · ${fechaCorta(fotoA.created_at)}`, 16, 16)
      const textoB = `DESPUÉS · ${fechaCorta(fotoB.created_at)}`
      etiqueta(ctx, textoB, anchoA + 16, 16)

      // Marca de agua Sati's en la franja inferior
      ctx.fillStyle = '#B57A96'
      ctx.font = '600 44px Fraunces, serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText("Sati's · Centro Estético", canvas.width / 2, alto + 45)

      const blob = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', 0.9))
      const archivo = new File([blob], 'satis-antes-despues.jpg', { type: 'image/jpeg' })

      if (navigator.canShare?.({ files: [archivo] })) {
        await navigator.share({ files: [archivo], title: "Sati's · Antes y después" })
      } else {
        const enlace = document.createElement('a')
        enlace.href = URL.createObjectURL(blob)
        enlace.download = archivo.name
        enlace.click()
        URL.revokeObjectURL(enlace.href)
      }
    } catch (e) {
      if (e.name !== 'AbortError') console.error(e)
    } finally {
      setCompartiendo(false)
    }
  }

  return (
    <div className="pb-24">
      <Encabezado titulo="Antes / Después" conAtras />
      <div className="max-w-lg mx-auto px-4 pt-4 space-y-4">
        {fotos.length < 2 && (
          <p className="text-center text-tinta/50 py-8">
            Se necesitan al menos 2 fotos para comparar.
          </p>
        )}

        {fotos.length >= 2 && (
          <>
            <div>
              <p className="etiqueta">1. Elige la zona</p>
              <div className="flex flex-wrap gap-2">
                {zonas.map((z) => (
                  <button
                    key={z}
                    onClick={() => {
                      setZona(z)
                      setSeleccion([])
                    }}
                    className={`chip ${zona === z ? 'chip-on' : 'chip-off'}`}
                  >
                    {z}
                  </button>
                ))}
              </div>
            </div>

            {zona && (
              <div>
                <p className="etiqueta">2. Toca 2 fotos de esa zona ({seleccion.length}/2)</p>
                <div className="grid grid-cols-4 gap-2">
                  {fotosZona.map((f) => {
                    const activa = seleccion.some((s) => s.id === f.id)
                    return (
                      <button key={f.id} onClick={() => alternarFoto(f)} className="relative">
                        <ImagenPrivada
                          bucket={BUCKET_FOTOS}
                          path={f.storage_path}
                          alt={f.tipo}
                          className={`w-full aspect-square object-cover rounded-xl ${
                            activa ? 'ring-4 ring-malva' : ''
                          }`}
                        />
                        <span className="absolute top-1 right-1 text-[10px] font-bold bg-white/90 rounded px-1">
                          {fechaCorta(f.created_at)}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {urls && (
              <div className="space-y-3">
                <p className="etiqueta">3. Desliza para comparar</p>
                <div className="relative rounded-2xl overflow-hidden select-none aspect-[3/4] bg-malva-suave">
                  {/* Después (fondo, completa) */}
                  <img src={urls.despues} alt="Después" className="absolute inset-0 w-full h-full object-cover" draggable={false} />
                  {/* Antes (encima, recortada por el slider) */}
                  <div
                    className="absolute inset-0 overflow-hidden"
                    style={{ width: `${posicion}%` }}
                  >
                    <img
                      src={urls.antes}
                      alt="Antes"
                      className="absolute inset-0 h-full object-cover max-w-none"
                      style={{ width: `${10000 / posicion}%` }}
                      draggable={false}
                    />
                  </div>
                  {/* Línea del slider */}
                  <div className="absolute inset-y-0 w-1 bg-white shadow-md" style={{ left: `calc(${posicion}% - 2px)` }}>
                    <span className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 left-1/2 w-9 h-9 rounded-full bg-white shadow flex items-center justify-center text-malva font-bold">
                      ↔
                    </span>
                  </div>
                  {/* Fechas */}
                  <span className="absolute top-2 left-2 text-xs font-bold bg-tinta/70 text-white rounded px-2 py-1">
                    {fechaCorta(fotoA.created_at)}
                  </span>
                  <span className="absolute top-2 right-2 text-xs font-bold bg-verde-ok text-white rounded px-2 py-1">
                    {fechaCorta(fotoB.created_at)}
                  </span>
                  {/* Control táctil */}
                  <input
                    type="range"
                    min="2"
                    max="98"
                    value={posicion}
                    onChange={(e) => setPosicion(Number(e.target.value))}
                    aria-label="Deslizar comparación"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
                  />
                </div>

                <button className="boton-principal" onClick={compartir} disabled={compartiendo}>
                  {compartiendo ? 'Generando imagen…' : '📤 Compartir'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function cargarImagen(url) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = url
  })
}

function etiqueta(ctx, texto, x, y) {
  ctx.save()
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  const ancho = ctx.measureText(texto).width
  ctx.fillStyle = 'rgba(74, 59, 68, 0.75)'
  ctx.fillRect(x - 8, y - 6, ancho + 16, 44)
  ctx.fillStyle = '#FFFFFF'
  ctx.fillText(texto, x, y)
  ctx.restore()
}
