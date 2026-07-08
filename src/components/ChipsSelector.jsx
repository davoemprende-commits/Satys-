/**
 * Selector de chips grandes tocables (multiselección).
 * opciones: [{ id, nombre }] · seleccion: array de ids
 */
export default function ChipsSelector({ opciones, seleccion, onChange }) {
  function alternar(id) {
    if (seleccion.includes(id)) {
      onChange(seleccion.filter((x) => x !== id))
    } else {
      onChange([...seleccion, id])
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {opciones.map((op) => {
        const activo = seleccion.includes(op.id)
        return (
          <button
            key={op.id}
            type="button"
            onClick={() => alternar(op.id)}
            className={`chip ${activo ? 'chip-on' : 'chip-off'}`}
          >
            {activo && <span className="mr-1">✓</span>}
            {op.nombre}
          </button>
        )
      })}
    </div>
  )
}
