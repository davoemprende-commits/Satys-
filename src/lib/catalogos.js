// Catálogos del formulario físico de Sati's

export const AFECCIONES = [
  { id: 'alergias', nombre: 'Alergias' },
  { id: 'irritacion', nombre: 'Irritación' },
  { id: 'inflamacion', nombre: 'Inflamación' },
  { id: 'sensibilidad', nombre: 'Sensibilidad' },
  { id: 'ardor', nombre: 'Ardor' },
  { id: 'diabetes', nombre: 'Diabetes' },
  { id: 'artritis', nombre: 'Artritis' },
  { id: 'heridas', nombre: 'Heridas' },
  { id: 'fracturas', nombre: 'Fracturas' },
  { id: 'enfermedad_sanguinea', nombre: 'Enfermedad sanguínea' },
  { id: 'tiroides', nombre: 'Tiroides' },
  { id: 'cirugia_reciente', nombre: 'Cirugía reciente' },
  { id: 'sobreviviente_cancer', nombre: 'Sobreviviente de cáncer' },
  { id: 'embarazo', nombre: 'Embarazo' },
  { id: 'hipertension', nombre: 'Hipertensión' },
  { id: 'ets', nombre: 'ETS' },
  { id: 'otra', nombre: 'Otra' },
]

// Servicios: se guardan como "categoria:item"
export const SERVICIOS = {
  corporales: {
    nombre: 'Corporales',
    items: {
      celulitis: 'Celulitis',
      reduccion_moldeo: 'Reducción y moldeo',
      sueroterapia: 'Sueroterapia',
      posoperatorios: 'Posoperatorios',
      escleroterapia: 'Escleroterapia',
      gluteos: 'Glúteos',
      kinestetico: 'Kinestético',
      posquirurgico: 'Posquirúrgico',
    },
  },
  faciales: {
    nombre: 'Faciales',
    items: {
      limpieza_basica: 'Limpieza básica',
      limpieza_profunda: 'Limpieza profunda',
      hidratacion_nutricion: 'Hidratación y nutrición',
      mascarillas_antiedad: 'Mascarillas antiedad',
      plasma: 'Plasma',
      dermapen: 'Dermapen',
      alopecia: 'Alopecia',
      melasmas: 'Melasmas',
    },
  },
  rejuvenecimiento: {
    nombre: 'Rejuvenecimiento',
    items: {
      botox: 'Bótox',
      pink_glow: 'Pink glow',
      ojeras: 'Ojeras',
      hidratacion_facial: 'Hidratación facial',
      vitamina_facial: 'Vitamina facial',
      cauterizacion_lunares: 'Cauterización de lunares',
      acido_hialuronico: 'Ácido hialurónico',
      bioestimuladores: 'Bioestimuladores',
    },
  },
  depilacion_laser: {
    nombre: 'Depilación láser',
    items: {
      axilas: 'Axilas',
      piernas: 'Piernas',
      entrepierna: 'Entrepierna',
      vikini: 'Vikini',
      menton_mejillas: 'Mentón y mejillas',
    },
  },
}

/** "facial:dermapen" -> "Dermapen (Faciales)" */
export function nombreServicio(clave) {
  if (!clave) return ''
  const [cat, item] = clave.split(':')
  const categoria = SERVICIOS[cat]
  if (!categoria) return clave
  const nombre = categoria.items[item]
  return nombre || clave
}

export function nombreAfeccion(id) {
  const a = AFECCIONES.find((x) => x.id === id)
  return a ? a.nombre : id
}

/** Lista plana de servicios para selects: [{clave, nombre, categoria}] */
export function listaServicios() {
  const lista = []
  for (const [cat, { nombre: nombreCat, items }] of Object.entries(SERVICIOS)) {
    for (const [item, nombre] of Object.entries(items)) {
      lista.push({ clave: `${cat}:${item}`, nombre, categoria: nombreCat })
    }
  }
  return lista
}

export const MANIFIESTO_LEGAL = `Manifiesto que la información suministrada en este formulario es veraz y completa. Autorizo a Sati's Centro Estético la realización de los procedimientos estéticos seleccionados, habiendo sido informada de sus características, cuidados y posibles reacciones.

De acuerdo con la Ley 1581 de 2012 (habeas data), autorizo el tratamiento de mis datos personales y de salud con fines de gestión de mi historia clínica estética. Autorizo igualmente la toma de fotografías de seguimiento, que harán parte confidencial de mi historia.`
