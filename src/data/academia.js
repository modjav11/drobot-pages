// Academia de Drobot (#/academia) y Certificaciones
// (#/academia/certificaciones).
//
// Solo textos de presentación y navegación. No describe programas,
// certificaciones ni contenidos que no estén confirmados: los módulos viven
// en data/cursos.js y las etapas de estudio en data/rutasEstudio.js.

export const academia = {
  eyebrow: 'DROBOT / ACADEMIA',
  title: 'Academia',
  // Texto publicado en la línea de servicio «Educación y Academia STEM»
  // (content.services).
  intro:
    'Cursos de inducción, formación de especialistas y robótica de competencia (Minisumo).',
  lead: 'Elige un área para comenzar.',

  // Accesos de la portada, en orden. `path`: ruta interna de la SPA.
  areas: [
    {
      id: 'modulos',
      path: 'academia/modulos',
      title: 'Módulos',
      description:
        'Catálogo de módulos de aprendizaje. Cada módulo se publicará con su temario, nivel y duración cuando esté confirmado.',
      action: 'Ver módulos',
    },
    {
      id: 'rutas',
      path: 'rutas-estudio',
      title: 'Rutas de estudio',
      description:
        'La ruta de insignias en cuatro etapas, de secundaria a nivel profesional.',
      action: 'Ver la ruta',
    },
    {
      id: 'certificaciones',
      path: 'academia/certificaciones',
      title: 'Certificaciones',
      description: 'Información de certificaciones en preparación.',
      action: 'Ver estado',
    },
  ],
};

// ESTADO DE LOS DATOS: no existe ninguna certificación, acreditación,
// convenio ni autorización documentada. `items` está vacío a propósito y la
// página muestra espacios reservados. Para publicar una certificación,
// añade un registro con:
//   id           identificador interno único.
//   title        nombre oficial.
//   issuer       institución que la emite (solo si está documentado).
//   description  descripción breve.
//   logo         ruta del distintivo en public/ (null = sin logotipo).
//   alt          descripción del distintivo.
export const certificaciones = {
  eyebrow: 'DROBOT / ACADEMIA',
  title: 'Certificaciones',
  intro:
    'Este apartado presentará la información sobre certificaciones y distintivos de la Academia una vez que esté confirmada y documentada.',
  status: 'Información de certificaciones en preparación.',

  slots: {
    eyebrow: 'ESPACIOS RESERVADOS',
    title: 'Próximas incorporaciones',
    label: 'Espacio reservado',
    count: 3,
  },

  badges: {
    eyebrow: 'DISTINTIVOS',
    title: 'Logotipos y distintivos',
    note: 'Se mostrarán aquí cuando estén confirmados.',
    count: 4,
  },

  items: [],
};
