import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Boxes } from 'lucide-react';

/**
 * Imagen de un kit. Sin `src`, o si la carga falla, muestra una superficie
 * azul hielo con iconografía técnica (nunca una imagen rota ni de stock).
 */
export function KitImage({ image, className = '', eager = false }) {
  const [failed, setFailed] = useState(false);

  if (image?.src && !failed) {
    return (
      <img
        className={`kit-image ${className}`}
        src={image.src}
        alt={image.alt ?? ''}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <span className={`kit-image kit-surface ${className}`} aria-hidden="true">
      <Boxes className="kit-surface-icon" strokeWidth={0.8} />
    </span>
  );
}

const pad = value => String(value).padStart(2, '0');

/**
 * Galería de la ficha: imagen principal y miniaturas.
 * Ratón: clic en miniaturas o flechas. Teclado: ← → Inicio/Fin sobre las
 * miniaturas. Táctil: deslizar sobre la imagen principal.
 */
export default function KitGallery({ images = [], name, fallbackAlt = '' }) {
  const [active, setActive] = useState(0);
  const thumbRefs = useRef([]);
  const touchX = useRef(null);

  const list = images.map(image => ({
    ...image,
    alt: image.alt || fallbackAlt || name,
  }));
  const count = list.length;
  const current = list[active] ?? null;

  function select(index, focus = false) {
    if (!count) return;

    const next = (index + count) % count;

    setActive(next);
    if (focus) thumbRefs.current[next]?.focus();
  }

  function handleThumbKeyDown(event, index) {
    const keys = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: count - 1,
    };

    if (!(event.key in keys)) return;

    event.preventDefault();
    select(keys[event.key], true);
  }

  function handleTouchEnd(event) {
    if (touchX.current === null || count < 2) return;

    const delta = event.changedTouches[0].clientX - touchX.current;

    if (Math.abs(delta) > 50) select(active + (delta < 0 ? 1 : -1));
    touchX.current = null;
  }

  return (
    <div className="kit-gallery">
      <figure
        className="kit-gallery-main"
        onTouchStart={event => {
          touchX.current = event.touches[0].clientX;
        }}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={() => {
          touchX.current = null;
        }}
      >
        {/* La clave reinicia la animación de entrada al cambiar de imagen. */}
        <KitImage
          key={active}
          image={current}
          className="kit-gallery-photo"
          eager
        />

        {count > 1 && (
          <>
            <button
              type="button"
              className="kit-gallery-arrow is-previous"
              aria-label="Imagen anterior"
              onClick={() => select(active - 1)}
            >
              <ArrowLeft size={20} aria-hidden="true" />
            </button>

            <button
              type="button"
              className="kit-gallery-arrow is-next"
              aria-label="Imagen siguiente"
              onClick={() => select(active + 1)}
            >
              <ArrowRight size={20} aria-hidden="true" />
            </button>

            <figcaption className="kit-gallery-count" aria-live="polite">
              {pad(active + 1)} <small>/ {pad(count)}</small>
            </figcaption>
          </>
        )}
      </figure>

      {count > 1 && (
        <div
          className="kit-gallery-thumbs"
          role="group"
          aria-label={`Imágenes de ${name}`}
        >
          {list.map((image, index) => (
            <button
              key={image.src ?? index}
              ref={element => (thumbRefs.current[index] = element)}
              type="button"
              className="kit-gallery-thumb"
              aria-label={`Ver imagen ${index + 1} de ${count}: ${image.alt}`}
              aria-current={index === active ? 'true' : undefined}
              tabIndex={index === active ? 0 : -1}
              onClick={() => select(index)}
              onKeyDown={event => handleThumbKeyDown(event, index)}
            >
              <KitImage image={{ ...image, alt: '' }} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
