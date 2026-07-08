function Corazon({ activo, color }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-7 h-7"
      fill={activo ? color : 'none'}
      stroke={activo ? color : '#B57A96'}
      strokeWidth="2"
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  )
}

/**
 * Pregunta Sí/No con dos corazones, como el formulario físico de Sati's.
 * valor: true | false | null (sin responder)
 */
export default function ToggleCorazones({ pregunta, valor, onChange }) {
  return (
    <div className="tarjeta">
      <p className="font-semibold mb-3">{pregunta}</p>
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onChange(true)}
          className={`min-h-[52px] rounded-xl border-2 flex items-center justify-center gap-2 font-bold transition-colors ${
            valor === true ? 'border-coral-alerta bg-coral-alerta/10' : 'border-malva-suave bg-white'
          }`}
        >
          <Corazon activo={valor === true} color="#D98880" />
          Sí
        </button>
        <button
          type="button"
          onClick={() => onChange(false)}
          className={`min-h-[52px] rounded-xl border-2 flex items-center justify-center gap-2 font-bold transition-colors ${
            valor === false ? 'border-verde-ok bg-verde-ok/10' : 'border-malva-suave bg-white'
          }`}
        >
          <Corazon activo={valor === false} color="#7FA98D" />
          No
        </button>
      </div>
    </div>
  )
}
