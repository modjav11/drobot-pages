import { ArrowUpRight } from 'lucide-react';

import { KitImage } from './KitGallery';
import { hrefFor } from '../useHashView';
import { availabilityLabels, kitTexts } from '../../data/kitsRobotica';

/**
 * Tarjeta del catálogo. Un único enlace (el nombre) cubre toda la tarjeta;
 * «Conocer kit» es su indicador visual.
 */
export default function KitCard({ kit, onOpenView }) {
  const path = `kits-robotica/${kit.slug}`;
  const image = kit.images?.[0]
    ? { ...kit.images[0], alt: kit.images[0].alt || kit.alt || kit.name }
    : null;
  const availability = availabilityLabels[kit.availability];

  return (
    <article className="kit-card">
      <div className="kit-card-media">
        <KitImage image={image} />
        {kit.category && <span className="kit-card-category">{kit.category}</span>}
      </div>

      <div className="kit-card-body">
        <h3 className="kit-card-title">
          <a
            href={hrefFor(path)}
            onClick={event => onOpenView(event, path)}
          >
            {kit.name}
          </a>
        </h3>

        {kit.shortDescription && (
          <p className="kit-card-text">{kit.shortDescription}</p>
        )}

        <div className="kit-card-foot">
          <div>
            <p className={`kit-card-price${kit.priceLabel ? '' : ' is-quote'}`}>
              {kit.priceLabel ?? kitTexts.price}
            </p>
            {availability && (
              <p className="kit-card-availability">{availability}</p>
            )}
          </div>

          <span className="kit-card-cta" aria-hidden="true">
            Conocer kit
            <ArrowUpRight size={16} />
          </span>
        </div>
      </div>
    </article>
  );
}
