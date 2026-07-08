import { NavLink } from 'react-router-dom'

const tabs = [
  {
    ruta: '/',
    nombre: 'Pacientes',
    icono: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6">
        <path d="M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2" strokeLinecap="round" />
        <circle cx="10" cy="7" r="4" />
        <path d="M21 21v-2a4 4 0 0 0-3-3.87" strokeLinecap="round" />
        <path d="M15 3.13a4 4 0 0 1 0 7.75" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    ruta: '/nueva-sesion',
    nombre: 'Nueva sesión',
    icono: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v8M8 12h8" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    ruta: '/agenda',
    nombre: 'Agenda',
    icono: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6">
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <path d="M16 2v4M8 2v4M3 10h18" strokeLinecap="round" />
      </svg>
    ),
  },
]

export default function NavInferior() {
  return (
    <nav className="fixed bottom-0 inset-x-0 bg-white border-t border-malva-suave z-40 pb-[env(safe-area-inset-bottom)]">
      <div className="grid grid-cols-3 max-w-lg mx-auto">
        {tabs.map((tab) => (
          <NavLink
            key={tab.ruta}
            to={tab.ruta}
            end={tab.ruta === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 py-2 min-h-[56px] justify-center text-xs font-semibold ${
                isActive ? 'text-malva' : 'text-tinta/50'
              }`
            }
          >
            {tab.icono}
            {tab.nombre}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
