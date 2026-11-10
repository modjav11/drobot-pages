// Kits de robótica (#/kits-robotica y #/kits-robotica/:slug).
//
// ESTADO: en el proyecto no hay kits documentados (modelos, fotografías,
// componentes, especificaciones, variantes ni precios). La única referencia
// confirmada es la línea de servicio «Manufactura e Impresión 3D»
// (content.services): «Diseño mecánico, venta de piezas 3D impresas y kits
// de robótica». Por eso `items` está vacío y la página muestra el catálogo
// en preparación. No añadir kits sin datos confirmados.
//
// Para publicar un kit, añade un objeto a `items` (los componentes no
// necesitan cambios). Campos (todos opcionales salvo id, slug y name):
//
//   id                identificador interno único.
//   slug              fragmento de URL: #/kits-robotica/<slug>.
//   name              nombre comercial confirmado.
//   category          categoría (null = no se muestra).
//   shortDescription  texto de la tarjeta del catálogo.
//   description       texto de la ficha (string o lista de párrafos).
//   images            [{ src, alt }] fotografías originales en public/.
//                     La primera es la principal. Vacío = superficie de marca.
//   alt               texto alternativo general, si una imagen no trae el suyo.
//   price             importe numérico confirmado (uso interno; null = sin precio).
//   priceLabel        precio ya formateado para mostrar («$0,000 MXN»).
//                     Sin priceLabel se muestra «Precio por cotizar».
//   availability      clave de `availabilityLabels` (null = no se muestra).
//   includedItems     [{ name, quantity? }] componentes confirmados.
//   specifications    [{ label, value }] (dimensiones, materiales,
//                     electrónica, compatibilidad, edad, requisitos…).
//   variants          [{ id, name, priceLabel? }] (vacío = sin variantes).
//   status            'publicado' | 'borrador' (solo se listan publicados).

export const availabilityLabels = {
  disponible: 'Disponible',
  'bajo-pedido': 'Bajo pedido',
  agotado: 'Agotado',
  proximamente: 'Próximamente',
};

export const kitsRobotica = {
  hero: {
    eyebrow: 'DROBOT / KITS DE ROBÓTICA',
    title: 'Kits de robótica',
    // Propuesta de texto, pendiente de validación.
    intro:
      'Experimentar, construir y comprender cómo funciona la tecnología: kits para aprender ingeniería con las manos.',
    // Línea de servicio publicada en content.services.
    sourceTitle: 'Manufactura e Impresión 3D',
    sourceText:
      'Diseño mecánico, venta de piezas 3D impresas y kits de robótica.',
  },

  catalog: {
    eyebrow: 'CATÁLOGO',
    title: 'Nuestros kits',
    emptyTitle: 'Catálogo en preparación',
    emptyText:
      'Estamos documentando nuestros kits: fotografías, componentes y especificaciones. Mientras tanto, puedes solicitarnos información.',
    // Estructura de cada ficha (no describe productos).
    sheet: [
      'Fotografías del kit',
      '¿Qué incluye?',
      'Especificaciones técnicas',
      'Precio o cotización',
    ],
  },

  items: [],
};

export const kitTexts = {
  price: 'Precio por cotizar',
  pending: 'Por confirmar',
};

/** Kits visibles en el catálogo y con ficha propia. */
export const publishedKits = () =>
  kitsRobotica.items.filter(kit => kit.status !== 'borrador');

export const findKit = slug =>
  publishedKits().find(kit => kit.slug === slug) ?? null;
