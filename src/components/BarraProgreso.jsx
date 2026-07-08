export default function BarraProgreso({ paso, total }) {
  return (
    <div className="flex gap-2 my-4">
      {Array.from({ length: total }, (_, i) => (
        <div
          key={i}
          className={`h-2 flex-1 rounded-full transition-colors ${
            i < paso ? 'bg-malva' : 'bg-malva-suave'
          }`}
        />
      ))}
    </div>
  )
}
