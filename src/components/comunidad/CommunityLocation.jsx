import { MapPin } from 'lucide-react';
import { MediaSlot, Provisional } from './shared';

export default function CommunityLocation({ data }) {
  return (
    <section
      className="cm-section cm-location"
      aria-labelledby="cm-location-title"
    >
      <div className="cm-location-info">
        <p className="eyebrow" data-reveal>{data.eyebrow}</p>

        <h2 id="cm-location-title" data-reveal>{data.title}</h2>

        <p className="cm-location-text" data-reveal>
          {data.text} <Provisional />
        </p>

        <dl className="cm-location-fields" data-reveal>
          {data.fields.map(field => (
            <div key={field.label}>
              <dt>{field.label}</dt>
              <dd className={field.value ? '' : 'is-pending'}>
                {field.value ?? data.pendingLabel}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Espacio para el mapa: sin servicio externo ni marcador ficticio. */}
      <div className="cm-map" data-reveal>
        <svg
          className="cm-map-lines"
          viewBox="0 0 600 400"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <path d="M-20 300 C 120 250 180 330 320 280 S 520 200 640 240" />
          <path d="M-20 250 C 110 200 200 280 330 230 S 510 150 640 190" />
          <path d="M-20 200 C 100 150 210 230 340 180 S 500 100 640 140" />
          <path d="M-20 150 C 90 100 220 180 350 130 S 490 50 640 90" />
          <path d="M-20 100 C 80 50 230 130 360 80 S 480 0 640 40" />
        </svg>

        <p className="cm-map-label">
          <MapPin size={20} strokeWidth={1.6} aria-hidden="true" />
          {data.pendingLabel}
        </p>
      </div>

      <div className="cm-location-media">
        {data.media.map(media => (
          <MediaSlot
            key={media.id}
            media={media}
            className="cm-location-photo"
            tone="gray"
          />
        ))}
      </div>
    </section>
  );
}
