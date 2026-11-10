// Rutas de estudio (#/rutas-estudio y #/rutas-estudio/:nivel).
//
// Procede de la antigua «Ruta de Insignias» de Comunidad
// (comunidad.roadmap), adaptada a los cuatro niveles aprobados. Ninguna
// ruta, módulo, hora ni certificación está confirmada todavía:
//   - descriptionProvisional: true marca los textos sin validar.
//   - totalHours / hours: null se muestran como «Por definir». No se suman
//     ni se estiman horas.
//   - modulesConfirmed: false indica que los pasos del diagrama son espacios
//     provisionales («Módulo por definir») y no se cuentan como módulos.
//
// Estructura del diagrama (flow.steps), en orden de aprendizaje:
//   { id, type, modules: [módulo, …] }
//   type: 'and'      completar todos los módulos del paso (uno o varios).
//         'or'       completar uno de los módulos alternativos.
//         'optional' contenido complementario, no obligatorio.
//   módulo: { id, code, title, description, hours, status, requires: [id] }
// No añadir pasos 'or' ni 'optional' hasta que estén confirmados.

const pendingModule = (level, number) => {
  const code = String(number).padStart(2, '0');

  return {
    id: `${level}-m${code}`,
    code: `M-${code}`,
    title: null,
    description: null,
    hours: null,
    status: 'por-definir',
    requires: [],
    placeholder: true,
  };
};

// Tres espacios secuenciales provisionales por ruta, sin ramificaciones.
const pendingFlow = level => ({
  steps: [1, 2, 3].map(number => ({
    id: `${level}-paso-${number}`,
    type: 'and',
    modules: [pendingModule(level, number)],
  })),
});

export const rutasEstudio = {
  eyebrow: 'DROBOT / RUTAS DE ESTUDIO',
  title: 'Rutas de estudio',
  intro:
    'Un recorrido de crecimiento: de la secundaria al ejercicio profesional.',
  note:
    'Propuesta en desarrollo. Las etapas son provisionales y no corresponden a programas ni certificaciones existentes.',
  hint: 'Selecciona una insignia para ver su ruta.',

  levels: [
    {
      id: 'secundaria',
      slug: 'secundaria',
      name: 'Secundaria',
      icon: 'backpack',
      // Antes era el texto de Preparatoria, que abría la antigua ruta.
      description:
        'Primer acercamiento a los drones, la programación y la robótica.',
      descriptionProvisional: true,
      image: null,
      alt: '',
      mediaId: 'B-01',
      status: 'en-preparacion',
      totalHours: null,
      modulesConfirmed: false,
      flow: pendingFlow('secundaria'),
    },
    {
      id: 'preparatoria',
      slug: 'preparatoria',
      name: 'Preparatoria',
      icon: 'school',
      description:
        'Bases de programación, electrónica y vuelo aplicadas a proyectos.',
      descriptionProvisional: true,
      image: null,
      alt: '',
      mediaId: 'B-02',
      status: 'en-preparacion',
      totalHours: null,
      modulesConfirmed: false,
      flow: pendingFlow('preparatoria'),
    },
    {
      id: 'formacion-superior',
      slug: 'formacion-superior',
      name: 'Formación superior',
      icon: 'graduation',
      // Texto de la antigua ruta.
      description: 'Proyectos de ingeniería aplicada y trabajo en equipo.',
      descriptionProvisional: true,
      image: null,
      alt: '',
      mediaId: 'B-03',
      status: 'en-preparacion',
      totalHours: null,
      modulesConfirmed: false,
      flow: pendingFlow('formacion-superior'),
    },
    {
      id: 'profesional',
      slug: 'profesional',
      name: 'Profesional',
      icon: 'professional',
      // Texto de la antigua ruta.
      description: 'Aplicar lo aprendido en el ejercicio profesional.',
      descriptionProvisional: true,
      image: null,
      alt: '',
      mediaId: 'B-04',
      status: 'en-preparacion',
      totalHours: null,
      modulesConfirmed: false,
      flow: pendingFlow('profesional'),
    },
  ],
};

export const studyLevels = rutasEstudio.levels;

// Textos de los campos pendientes.
export const pendingStudy = {
  hours: 'Por definir',
  modules: 'Por definir',
  module: 'Módulo por definir',
  description: 'Contenido pendiente de confirmar.',
};
