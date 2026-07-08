import { useNavigate } from 'react-router-dom'

export default function Encabezado({ titulo, conAtras = false, accion = null }) {
  const navigate = useNavigate()
  return (
    <header className="sticky top-0 z-30 bg-malva text-white pt-[env(safe-area-inset-top)]">
      <div className="max-w-lg mx-auto flex items-center gap-2 px-3 h-14">
        {conAtras && (
          <button
            onClick={() => navigate(-1)}
            aria-label="Volver"
            className="w-11 h-11 flex items-center justify-center -ml-1"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-6 h-6">
              <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}
        <h1 className="font-display text-xl flex-1 truncate">{titulo}</h1>
        {accion}
      </div>
    </header>
  )
}
