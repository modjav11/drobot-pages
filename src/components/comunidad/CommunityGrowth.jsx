import { ArrowUpRight, Lightbulb, Sprout, Users } from 'lucide-react';
import { MediaSlot, Provisional } from './shared';

const icons = {
  colabora: Users,
  aprende: Sprout,
  impulsa: Lightbulb,
};

export default function CommunityGrowth({ data, onNavigate }) {
  return (
    <section className="cm-section cm-growth" aria-labelledby="cm-growth-title">
      <header className="cm-growth-head">
        <p className="eyebrow" data-reveal>{data.eyebrow}</p>
        <h2 id="cm-growth-title" data-reveal>{data.title}</h2>
        <p className="cm-growth-intro" data-reveal>
          {data.intro} <Provisional />
        </p>
      </header>

      {/* Tres composiciones distintas: invitaciones, no convocatorias. */}
      <ul className="cm-growth-grid">
        {data.items.map((item, index) => {
          const Icon = icons[item.id];

          return (
            <li
              key={item.id}
              className={`cm-growth-item is-${item.id}`}
              data-reveal
            >
              <MediaSlot
                media={item.media}
                className="cm-growth-media"
                tone={index === 0 ? 'ice' : index === 1 ? 'gray' : 'deep'}
              />

              <div className="cm-growth-body">
                <span className="cm-growth-icon" aria-hidden="true">
                  <Icon strokeWidth={1.3} />
                </span>

                <p className="cm-growth-kicker">
                  INVITACIÓN {String(index + 1).padStart(2, '0')}
                </p>

                <h3>{item.title}</h3>
                <p>{item.text}</p>

                <a
                  className="text-link"
                  href="#/contacto"
                  onClick={event => onNavigate(event, 'contacto')}
                >
                  {item.cta}
                  <ArrowUpRight size={18} aria-hidden="true" />
                </a>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
