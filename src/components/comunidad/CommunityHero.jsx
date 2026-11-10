import { forwardRef } from 'react';
import { MediaSlot, Provisional } from './shared';

const CommunityHero = forwardRef(function CommunityHero({ data }, titleRef) {
  const [main, secondary] = data.media;

  return (
    <header className="cm-section cm-hero">
      <div className="cm-hero-copy">
        <p className="eyebrow" data-reveal>{data.eyebrow}</p>

        <h1 id="cm-title" ref={titleRef} tabIndex={-1} data-reveal>
          {data.title}
        </h1>

        <p className="cm-hero-intro" data-reveal>
          {data.intro} <Provisional />
        </p>
      </div>

      <div className="cm-hero-media" data-reveal>
        <MediaSlot media={main} className="cm-hero-main" tone="ice" />
        <MediaSlot media={secondary} className="cm-hero-secondary" tone="deep" />
      </div>
    </header>
  );
});

export default CommunityHero;
