import { useEffect } from 'react';
import { Camera } from 'lucide-react';

// Las etiquetas de pendiente solo se muestran en desarrollo.
export const SHOW_PENDING = import.meta.env.DEV;

/**
 * Fotografía o, mientras no exista, una superficie de marca (no simula una
 * foto). `tone`: ice | gray | deep.
 */
export function MediaSlot({ media, className = '', tone = 'ice' }) {
  if (media?.image) {
    return (
      <img
        className={`cm-media ${className}`}
        src={media.image}
        alt={media.alt}
        loading="lazy"
        decoding="async"
      />
    );
  }

  return (
    <div
      className={`cm-media cm-slot tone-${tone} ${className}`}
      aria-hidden="true"
    >
      <Camera className="cm-slot-icon" strokeWidth={1} />

      {SHOW_PENDING && media?.id && (
        <span className="cm-slot-label">Imagen pendiente · {media.id}</span>
      )}
    </div>
  );
}

/** Marca de texto provisional, visible solo en desarrollo. */
export function Provisional() {
  if (!SHOW_PENDING) return null;

  return (
    <span className="cm-provisional" aria-hidden="true">
      Texto provisional
    </span>
  );
}

/**
 * Aparición progresiva de los elementos [data-reveal] dentro de rootRef.
 * Los que entran a la vez se escalonan. Sin JS o con movimiento reducido el
 * contenido es visible (el CSS solo oculta con .is-reveal-ready).
 */
export function useReveal(rootRef) {
  useEffect(() => {
    const root = rootRef.current;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const items = root.querySelectorAll('[data-reveal]');

    const observer = new IntersectionObserver(
      entries => {
        entries
          .filter(entry => entry.isIntersecting)
          .forEach((entry, order) => {
            entry.target.style.setProperty(
              '--reveal-delay',
              `${Math.min(order, 5) * 80}ms`
            );
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          });
      },
      { rootMargin: '0px 0px -10% 0px' }
    );

    root.classList.add('is-reveal-ready');
    items.forEach(item => observer.observe(item));

    return () => {
      observer.disconnect();
      root.classList.remove('is-reveal-ready');
    };
  }, [rootRef]);
}
