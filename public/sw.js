// Service worker mínimo: cachea el cascarón de la app para abrir rápido.
// Los datos y fotos SIEMPRE van a la red (información de salud, signed URLs).
const CACHE = 'satis-v1'
const CASCARON = ['/', '/manifest.webmanifest', '/icono.svg']

self.addEventListener('install', (evento) => {
  evento.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(CASCARON)))
  self.skipWaiting()
})

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches.keys().then((claves) =>
      Promise.all(claves.filter((c) => c !== CACHE).map((c) => caches.delete(c)))
    )
  )
  self.clients.claim()
})

self.addEventListener('fetch', (evento) => {
  const url = new URL(evento.request.url)
  // Solo mismo origen y solo GET; nunca cachear Supabase
  if (evento.request.method !== 'GET' || url.origin !== self.location.origin) return

  evento.respondWith(
    fetch(evento.request)
      .then((respuesta) => {
        // Cachear assets estáticos del build (inmutables por hash)
        if (respuesta.ok && (url.pathname.startsWith('/assets/') || CASCARON.includes(url.pathname))) {
          const copia = respuesta.clone()
          caches.open(CACHE).then((cache) => cache.put(evento.request, copia))
        }
        return respuesta
      })
      .catch(() =>
        caches.match(evento.request).then((cacheada) => cacheada || caches.match('/'))
      )
  )
})
