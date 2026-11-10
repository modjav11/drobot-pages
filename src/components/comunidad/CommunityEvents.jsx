import { MediaSlot, Provisional } from './shared';

const PENDING = 'Por confirmar';

export default function CommunityEvents({ data }) {
  return (
    <section className="cm-section cm-events" aria-labelledby="cm-events-title">
      <header className="cm-events-head">
        <p className="eyebrow" data-reveal>{data.eyebrow}</p>

        <h2 id="cm-events-title" data-reveal>{data.title}</h2>

        <div className="cm-events-aside" data-reveal>
          <p>
            {data.intro} <Provisional />
          </p>

          {/* Tipos de participación que distingue cada registro. */}
          <ul className="cm-roles" aria-label="Tipos de participación">
            {Object.values(data.roles).map(role => (
              <li key={role}>{role}</li>
            ))}
          </ul>
        </div>
      </header>

      <ol className="cm-events-grid">
        {data.items.map((item, index) => (
          <li
            key={item.id}
            className={`cm-event is-${item.orientation}`}
            data-reveal
          >
            <MediaSlot
              media={item}
              className="cm-event-media"
              tone={index % 2 ? 'gray' : 'ice'}
            />

            <div className="cm-event-info">
              <h3>{item.name ?? 'Evento por confirmar'}</h3>

              <dl>
                <div>
                  <dt>Año</dt>
                  <dd>{item.year ?? PENDING}</dd>
                </div>
                <div>
                  <dt>Lugar</dt>
                  <dd>{item.place ?? PENDING}</dd>
                </div>
                <div>
                  <dt>Participación</dt>
                  <dd>
                    <span className={`cm-role-tag${item.role ? '' : ' is-pending'}`}>
                      {item.role ? data.roles[item.role] : PENDING}
                    </span>
                  </dd>
                </div>
              </dl>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
