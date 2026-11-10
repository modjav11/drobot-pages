// Galería «Drobot en movimiento» (Inicio). Administración MANUAL: no hay
// conexión con la API de Instagram, scraping ni sincronización.
//
// Cada publicación:
//   id         identificador interno único.
//   image      ruta de la fotografía LOCAL en public/ (WebP o AVIF
//              recomendados, p. ej. '/instagram/ig-01.webp'). No usar URLs
//              del CDN de Instagram.
//   width,     dimensiones reales del archivo (evitan saltos de diseño).
//   height
//   alt        descripción de la fotografía.
//   permalink  URL original de la publicación
//              (https://www.instagram.com/p/…/). Nunca inventarla.
//   caption    texto opcional (solo si es el pie original).
//
// ESTADO: todavía no hay fotografías de publicaciones en el proyecto.
// Con `posts` vacío, en producción solo se muestra la invitación al perfil;
// en desarrollo se ven espacios pendientes (sin enlaces) para revisar la
// cinta.

export const instagram = {
  eyebrow: 'DROBOT / INSTAGRAM',
  title: 'Drobot en movimiento.',
  // Texto provisional.
  intro: 'Tecnología, proyectos y experiencias desde nuestra perspectiva.',
  handle: '@drobot.mx',
  // El enlace al perfil es content.socials.instagram (única fuente).

  posts: [],
};

// Espacios de revisión, solo en desarrollo.
export const PENDING_SLOTS = 8;
