import { ArrowUpRight } from 'lucide-react';
import { MediaSlot, Provisional } from './shared';

export default function CommunityFuture({ data, onNavigate }) {
  const [main, secondary] = data.media;

  return (
    <section className="cm-section cm-future" aria-labelledby="cm-future-title">
      <div className="cm-future-copy">
        <p className="eyebrow" data-reveal>{data.eyebrow}</p>

        <h2 id="cm-future-title" data-reveal>{data.title}</h2>

        <p className="cm-future-text" data-reveal>
          {data.text} <Provisional />
        </p>

        <a
          className="cm-future-cta"
          href="#/contacto"
          onClick={event => onNavigate(event, 'contacto')}
          data-reveal
        >
          {data.cta}
          <ArrowUpRight size={20} aria-hidden="true" />
        </a>
      </div>

      <div className="cm-future-media" data-reveal>
        <MediaSlot media={main} className="cm-future-main" tone="deep" />
        <MediaSlot media={secondary} className="cm-future-secondary" tone="ice" />
      </div>
    </section>
  );
}
