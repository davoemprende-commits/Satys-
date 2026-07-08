import { useRef } from 'react'
import SignatureCanvas from 'react-signature-canvas'

/**
 * Firma con el dedo sobre canvas.
 * onChange recibe el dataURL PNG de la firma (o null si se borra).
 */
export default function FirmaPad({ titulo, onChange }) {
  const ref = useRef(null)

  function alTerminarTrazo() {
    if (ref.current && !ref.current.isEmpty()) {
      onChange(ref.current.getTrimmedCanvas().toDataURL('image/png'))
    }
  }

  function borrar() {
    ref.current?.clear()
    onChange(null)
  }

  return (
    <div className="tarjeta">
      <div className="flex items-center justify-between mb-2">
        <p className="font-semibold">{titulo}</p>
        <button type="button" onClick={borrar} className="text-sm font-semibold text-malva px-3 py-2">
          Borrar
        </button>
      </div>
      <div className="rounded-xl border-2 border-dashed border-malva-suave bg-white overflow-hidden">
        <SignatureCanvas
          ref={ref}
          penColor="#4A3B44"
          onEnd={alTerminarTrazo}
          canvasProps={{ className: 'w-full h-40', style: { touchAction: 'none' } }}
        />
      </div>
      <p className="text-xs text-tinta/50 mt-1 text-center">Firmar con el dedo dentro del recuadro</p>
    </div>
  )
}
