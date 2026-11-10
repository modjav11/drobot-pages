import { BookOpen, Cpu, HeartHandshake, Users } from 'lucide-react';
import { MediaSlot, Provisional } from './shared';

const icons = {
  learn: BookOpen,
  collaborate: Users,
  technology: Cpu,
  closeness: HeartHandshake,
};

export default function CommunityWhy({ data }) {
  return (
    <section className="cm-section cm-why" aria-labelledby="cm-why-title">
      <div className="cm-why-copy">
        <p className="eyebrow" data-reveal>{data.eyebrow}</p>

        <h2 id="cm-why-title" data-reveal>{data.title}</h2>

        {data.paragraphs.map(paragraph => (
          <p className="cm-why-text" key={paragraph} data-reveal>
            {paragraph}
          </p>
        ))}

        <Provisional />

        <ul className="cm-pillars">
          {data.pillars.map(pillar => {
            const Icon = icons[pillar.icon];

            return (
              <li key={pillar.label} data-reveal>
                <Icon strokeWidth={1.4} aria-hidden="true" />
                {pillar.label}
              </li>
            );
          })}
        </ul>
      </div>

      <div className="cm-why-visual" data-reveal>
        {/* Anillos técnicos decorativos alrededor de la fotografía. */}
        <span className="cm-why-ring" aria-hidden="true" />
        <MediaSlot media={data.media} className="cm-why-media" tone="ice" />
      </div>
    </section>
  );
}
