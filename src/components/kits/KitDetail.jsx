import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, ChevronRight } from 'lucide-react';

import KitGallery from './KitGallery';
import { hrefFor } from '../useHashView';
import { availabilityLabels, kitTexts } from '../../data/kitsRobotica';

// Los apartados sin datos se ocultan en producción; en desarrollo se
// muestran con «Por confirmar» para revisar la estructura.
const SHOW_PENDING = import.meta.env.DEV;

function Pending({ label }) {
  if (!SHOW_PENDING) return null;

  return (
    <p className="kd-pending">
      {label}: {kitTexts.pending}
    </p>
  );
}

/**
 * Ficha de un kit (#/kits-robotica/:slug): galería a la izquierda e
 * información a la derecha; debajo, «¿Qué incluye?» y especificaciones.
 * La única acción es solicitar cotización en Contacto: sin carrito ni pago.
 */
export default function KitDetail({ kit, onOpenView }) {
  const titleRef = useRef(null);
  const variants = kit.variants ?? [];
  const [variantId, setVariantId] = useState(variants[0]?.id ?? null);

  const variant = variants.find(item => item.id === variantId) ?? null;
  const priceLabel = variant?.priceLabel ?? kit.priceLabel ?? null;
  const availability = availabilityLabels[kit.availability];
  const included = kit.includedItems ?? [];
  const specs = kit.specifications ?? [];
  const paragraphs = Array.isArray(kit.description)
    ? kit.description
    : [kit.description ?? kit.shortDescription].filter(Boolean);

  // Al entrar en la vista, el foco pasa al título.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  const open = path => event => onOpenView(event, path);

  return (
    <main className="kit-detail" aria-labelledby="kd-title">
      <nav className="kd-breadcrumbs" aria-label="Ruta de navegación">
        <ol>
          <li>
            <a href={hrefFor('kits-robotica')} onClick={open('kits-robotica')}>
              Kits de robótica
            </a>
          </li>
          <li aria-hidden="true">
            <ChevronRight size={14} />
          </li>
          <li aria-current="page">{kit.name}</li>
        </ol>
      </nav>

      <div className="kd-grid">
        <KitGallery images={kit.images} name={kit.name} fallbackAlt={kit.alt} />

        <div className="kd-info">
          {kit.category && <p className="kd-category">{kit.category}</p>}

          <h1 id="kd-title" ref={titleRef} tabIndex={-1}>
            {kit.name}
          </h1>

          {paragraphs.map(text => (
            <p className="kd-description" key={text}>{text}</p>
          ))}

          <div className="kd-price">
            <span className="kd-price-label">Precio</span>
            <span className={`kd-price-value${priceLabel ? '' : ' is-quote'}`}>
              {priceLabel ?? kitTexts.price}
            </span>
            {availability && (
              <span className="kd-availability">{availability}</span>
            )}
          </div>

          {variants.length > 0 && (
            <div className="kd-variants" role="group" aria-labelledby="kd-variants-label">
              <p id="kd-variants-label" className="kd-section-label">Variantes</p>
              <div className="kd-variant-list">
                {variants.map(item => (
                  <button
                    key={item.id}
                    type="button"
                    className="kd-variant"
                    aria-pressed={item.id === variantId}
                    onClick={() => setVariantId(item.id)}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="kd-actions">
            <a
              className="kd-cta"
              href={hrefFor('contacto')}
              onClick={open('contacto')}
            >
              Solicitar cotización
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>

            <a
              className="kd-back"
              href={hrefFor('kits-robotica')}
              onClick={open('kits-robotica')}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Volver al catálogo
            </a>
          </div>

          <p className="kd-note">
            Sin compra en línea: la cotización se solicita mediante el
            formulario de contacto.
          </p>
        </div>
      </div>

      {(included.length > 0 || specs.length > 0 || SHOW_PENDING) && (
        <div className="kd-sections">
          {(included.length > 0 || SHOW_PENDING) && (
            <section className="kd-section" aria-labelledby="kd-included-title">
              <h2 id="kd-included-title">¿Qué incluye?</h2>

              {included.length ? (
                <ul className="kd-included">
                  {included.map(item => (
                    <li key={item.name}>
                      {item.quantity != null && (
                        <span className="kd-qty">{item.quantity}×</span>
                      )}
                      {item.name}
                    </li>
                  ))}
                </ul>
              ) : (
                <Pending label="Componentes incluidos" />
              )}
            </section>
          )}

          {(specs.length > 0 || SHOW_PENDING) && (
            <section className="kd-section" aria-labelledby="kd-specs-title">
              <h2 id="kd-specs-title">Especificaciones técnicas</h2>

              {specs.length ? (
                <dl className="kd-specs">
                  {specs.map(spec => (
                    <div key={spec.label}>
                      <dt>{spec.label}</dt>
                      <dd>{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <Pending label="Especificaciones" />
              )}
            </section>
          )}
        </div>
      )}
    </main>
  );
}
