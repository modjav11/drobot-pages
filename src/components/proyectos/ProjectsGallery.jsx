import { useRef, useState } from 'react';
import { Bookmark, Eye } from 'lucide-react';

import { MediaSlot } from '../comunidad/shared';
import { pendingProjectText, projectTitle } from '../../data/proyectos';
import './ProjectsGallery.css';

function getInitials(name = 'DR') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase() ?? '')
    .join('');
}

export default function ProjectsGallery({ items = [], onToggleBookmark }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const cardRefs = useRef([]);

  function handleKeyDown(event, index) {
    const keys = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: items.length - 1,
    };

    if (!(event.key in keys)) return;

    event.preventDefault();
    const next = (keys[event.key] + items.length) % items.length;
    setSelectedIndex(next);
    cardRefs.current[next]?.focus();
  }

  return (
    <section className="pg-bento-wrap" aria-label="Galería de proyectos">
      <div className="pg-bento-grid">
        {items.map((item, index) => {
          const title = projectTitle(item, index);
          const isFeatured = index === 0 || Boolean(item.featured);
          const isSelected = index === selectedIndex;
          const authorName = item.author || 'Drobot Dev Team';
          const viewsCount = typeof item.views === 'number' ? item.views : 18 + index * 2;
          const isBookmarked = Boolean(item.bookmarked);
          const projectId = item.id ?? `proyecto-${String(index + 1).padStart(2, '0')}`;

          return (
            <article
              key={projectId}
              ref={el => (cardRefs.current[index] = el)}
              tabIndex={0}
              className={[
                'pg-bento-card',
                isFeatured ? 'is-featured' : '',
                isSelected ? 'is-selected' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              aria-label={title}
              onClick={() => setSelectedIndex(index)}
              onKeyDown={e => handleKeyDown(e, index)}
            >
              <div className="pg-bento-media">
                <MediaSlot
                  media={{ ...item, id: item.mediaId }}
                  className="pg-bento-slot"
                  tone="deep"
                />
              </div>

              <div className="pg-bento-body">
                <div className="pg-bento-header">
                  <h2 className="pg-bento-title">{title}</h2>

                  <button
                    type="button"
                    className={`pg-bookmark-btn ${isBookmarked ? 'is-active' : ''}`}
                    aria-label={
                      isBookmarked
                        ? `Quitar ${title} de guardados`
                        : `Guardar ${title}`
                    }
                    aria-pressed={isBookmarked}
                    onClick={e => {
                      e.stopPropagation();
                      onToggleBookmark?.(projectId);
                    }}
                  >
                    <Bookmark
                      size={18}
                      fill={isBookmarked ? 'currentColor' : 'none'}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <div className="pg-bento-author">
                  {item.authorAvatar ? (
                    <img
                      src={item.authorAvatar}
                      alt={authorName}
                      className="pg-author-avatar"
                    />
                  ) : (
                    <span className="pg-author-fallback" aria-hidden="true">
                      {getInitials(authorName)}
                    </span>
                  )}
                  <span className="pg-author-name">{authorName}</span>
                </div>

                <p className="pg-bento-desc">
                  {item.description ?? pendingProjectText.description}
                </p>

                <div className="pg-bento-footer">
                  <span className="pg-bento-views" title="Visualizaciones">
                    <Eye size={16} aria-hidden="true" />
                    <span>{viewsCount}</span>
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}