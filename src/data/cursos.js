// Módulos de aprendizaje de Drobot (#/academia/modulos; antes #/cursos).
//
// ESTADO DE LOS DATOS: en el proyecto no existe todavía ningún curso
// confirmado (nombres, temarios, horas, precios ni portadas). Los registros
// de `items` son ESPACIOS PROVISIONALES: no representan cursos reales ni
// están abiertos a inscripción. Para publicar un curso basta con completar
// su registro; los componentes no necesitan cambios.
//
// Campos de cada curso:
//   id        identificador interno único.
//   slug      fragmento de URL reservado para su futura ficha.
//   title     nombre del curso (null = «Curso por publicar»).
//   description  descripción breve (null = «Contenido pendiente»).
//   image     ruta de la portada en public/ (null = superficie de marca).
//   alt       descripción de la portada.
//   status    clave de `estados`.
//   level     nivel confirmado (null = no se muestra).
//   hours     horas confirmadas, número (null = no se muestra).
//   price     precio confirmado, texto ya formateado (null = no se muestra).
//   featured  true = aparece también en el carrusel de destacados.

// Etiquetas de estado. Se usan en Cursos y en Rutas de estudio.
// tone: estilo visual de la etiqueta (ver Cursos.css).
export const estados = {
  nuevo: { label: 'Nuevo', tone: 'new' },
  disponible: { label: 'Disponible', tone: 'available' },
  proximamente: { label: 'Próximamente', tone: 'soon' },
  'en-preparacion': { label: 'En preparación', tone: 'draft' },
  'por-publicar': { label: 'Curso por publicar', tone: 'pending' },
  'por-definir': { label: 'Por definir', tone: 'pending' },
};

const pendingCourse = (number, featured = false) => {
  const code = String(number).padStart(2, '0');

  return {
    id: `curso-${code}`,
    slug: null,
    code: `C-${code}`,
    title: null,
    description: null,
    image: null,
    alt: '',
    status: 'por-publicar',
    level: null,
    hours: null,
    price: null,
    featured,
  };
};

export const cursos = {
  hero: {
    eyebrow: 'DROBOT / ACADEMIA',
    title: 'Módulos de aprendizaje',
    // Texto publicado en la línea de servicio «Educación y Academia STEM»
    // (content.services). No describe cursos concretos.
    description:
      'Cursos de inducción, formación de especialistas y robótica de competencia (Minisumo).',
    note: 'Catálogo en preparación. Los cursos se publicarán cuando estén confirmados.',
  },

  featured: {
    eyebrow: 'DESTACADOS',
    title: 'Cursos destacados',
  },

  catalog: {
    eyebrow: 'CATÁLOGO',
    title: 'Explora nuestros cursos',
    intro:
      'Cada espacio se completará con su temario, nivel y duración cuando el curso esté confirmado.',
  },

  // Espacios provisionales (ver nota superior).
  items: [
    pendingCourse(1, true),
    pendingCourse(2, true),
    pendingCourse(3, true),
    pendingCourse(4),
    pendingCourse(5),
    pendingCourse(6),
    pendingCourse(7),
    pendingCourse(8),
  ],
};

// Textos de los campos pendientes.
export const pendingText = {
  title: 'Curso por publicar',
  description: 'Contenido pendiente de confirmar.',
  hours: 'Por definir',
};
