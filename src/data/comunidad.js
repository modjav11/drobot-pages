// Comunidad Drobot (#/comunidad).
// TODO el contenido es PROVISIONAL y está pendiente de validación. Ningún
// texto describe programas, eventos, ubicaciones, personas ni resultados
// existentes: los campos sin confirmar valen null y se muestran como
// pendientes.
// image: ruta de la fotografía original en public/ (null = pendiente).
// alt: descripción de esa fotografía. id: identificador del inventario.

const pendingMedia = id => ({ id, image: null, alt: '' });

export const comunidad = {
  hero: {
    eyebrow: 'DROBOT / COMUNIDAD',
    title: 'Comunidad Drobot',
    intro:
      'Formación, encuentros y colaboración alrededor de los drones, la ingeniería y la tecnología.',
    media: [pendingMedia('C-01'), pendingMedia('C-02')],
  },

  // Motivación para participar en comunidad. No es la declaración de misión.
  why: {
    eyebrow: 'MOTIVACIÓN',
    title: '¿Por qué hacemos esto?',
    paragraphs: [
      'La formación STEM y la vinculación con instituciones académicas forman parte del trabajo de Drobot.',
      'Nos interesa acercar los drones, la ingeniería y la tecnología a más personas: aprender juntos, compartir lo que sabemos y colaborar en nuevas ideas.',
    ],
    pillars: [
      { icon: 'learn', label: 'Aprendizaje' },
      { icon: 'collaborate', label: 'Colaboración' },
      { icon: 'technology', label: 'Tecnología' },
      { icon: 'closeness', label: 'Cercanía' },
    ],
    media: pendingMedia('C-03'),
  },

  location: {
    eyebrow: 'PRESENCIA',
    title: '¿Dónde nos encontramos?',
    text:
      'La ubicación y la zona de trabajo de Drobot se publicarán aquí cuando estén confirmadas.',
    pendingLabel: 'UBICACIÓN PENDIENTE DE CONFIRMAR',
    // value: null hasta que se confirme. No se muestra ningún marcador.
    fields: [
      { label: 'Ciudad', value: null },
      { label: 'Estado', value: null },
      { label: 'Zona de trabajo', value: null },
    ],
    media: [pendingMedia('C-04'), pendingMedia('C-05')],
  },

  events: {
    eyebrow: 'ENCUENTROS',
    title: 'Competencias y conferencias',
    intro:
      'Un registro de competencias, conferencias y encuentros. Cada participación se publicará con su evento, año, lugar y tipo de participación.',
    roles: {
      participante: 'Participante',
      ponente: 'Ponente',
      organizador: 'Organizador',
      asistente: 'Asistente',
      colaborador: 'Colaborador',
    },
    // name, year, place y role (clave de roles) en null hasta confirmarse.
    items: [
      { ...pendingMedia('E-01'), name: null, year: null, place: null, role: null, orientation: 'landscape' },
      { ...pendingMedia('E-02'), name: null, year: null, place: null, role: null, orientation: 'portrait' },
      { ...pendingMedia('E-03'), name: null, year: null, place: null, role: null, orientation: 'portrait' },
      { ...pendingMedia('E-04'), name: null, year: null, place: null, role: null, orientation: 'landscape' },
    ],
  },

  // `cases` (Casos de Éxito) se trasladó a data/proyectos.js en la Fase 9D.

  roadmap: {
    eyebrow: 'RECORRIDO',
    title: 'Ruta de Insignias',
    intro:
      'Un recorrido de crecimiento: de la preparatoria al ejercicio profesional.',
    note:
      'Propuesta en desarrollo. Las etapas son provisionales y no corresponden a programas ni certificaciones existentes.',
    // Los extremos son fijos (Preparatoria y Profesional); las etapas
    // intermedias son una propuesta editable.
    stages: [
      {
        id: 'preparatoria',
        name: 'Preparatoria',
        icon: 'school',
        text: 'Primer acercamiento a los drones, la programación y la robótica.',
        media: pendingMedia('B-01'),
      },
      {
        id: 'formacion-superior',
        name: 'Formación superior',
        icon: 'graduation',
        text: 'Proyectos de ingeniería aplicada y trabajo en equipo.',
        media: pendingMedia('B-02'),
      },
      {
        id: 'especializacion',
        name: 'Especialización',
        icon: 'specialization',
        text: 'Profundizar en un área: vuelo, análisis geoespacial, software o inteligencia artificial.',
        media: pendingMedia('B-03'),
      },
      {
        id: 'profesional',
        name: 'Profesional',
        icon: 'professional',
        text: 'Aplicar lo aprendido en el ejercicio profesional.',
        media: pendingMedia('B-04'),
      },
    ],
  },

  // Invitaciones y aspiraciones: no son convocatorias ni programas activos.
  growth: {
    eyebrow: 'PARTICIPA',
    title: 'Forma parte de nuestro crecimiento',
    intro:
      'Si te interesa sumar, escríbenos. Estas son algunas formas en las que nos gustaría crecer con la comunidad.',
    items: [
      {
        id: 'colabora',
        title: 'Colabora con nosotros',
        text: 'Nos gustaría sumar a instituciones, empresas y profesionales interesados en desarrollar proyectos con drones y tecnología.',
        cta: 'Proponer una colaboración',
        media: pendingMedia('G-01'),
      },
      {
        id: 'aprende',
        title: 'Aprende y desarrolla tu talento',
        text: 'Queremos abrir más espacios para que estudiantes y profesionales aprendan sobre drones, ingeniería y tecnología.',
        cta: 'Quiero aprender',
        media: pendingMedia('G-02'),
      },
      {
        id: 'impulsa',
        title: 'Impulsa nuevas ideas',
        text: 'Si tienes una idea que pueda crecer con drones, software o inteligencia artificial, nos gustaría conocerla.',
        cta: 'Compartir una idea',
        media: pendingMedia('G-03'),
      },
    ],
  },

  // Aspiración: no describe compromisos, proyectos aprobados ni fechas.
  future: {
    eyebrow: 'HACIA DÓNDE VAMOS',
    title: 'Una visión hacia el futuro',
    text:
      'Imaginamos una comunidad cada vez más amplia, donde aprender y crear con tecnología esté al alcance de más personas.',
    cta: 'Hablemos',
    media: [pendingMedia('F-01'), pendingMedia('F-02')],
  },
};
