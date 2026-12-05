import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, LogIn, LogOut, UserPlus } from 'lucide-react';

import ProjectsGallery from './proyectos/ProjectsGallery';
import AuthModal, {
  clearStoredSession,
  getStoredSession,
} from './AuthModal';
import { Provisional } from './comunidad/shared';
import { hrefFor } from './useHashView';
import { proyectos } from '../data/proyectos';
import './Proyectos.css';

// Cuando tengas servidor, define VITE_API_PROYECTOS_URL en tu .env y listo.
const API_URL = import.meta.env.VITE_API_PROYECTOS_URL?.trim() || '';
const LOCAL_STORAGE_KEY = 'drobot_proyectos_local_v1';

function normalizeProject(raw, index) {
  const code = String(index + 1).padStart(2, '0');
  return {
    id: raw.id ?? `proyecto-${code}`,
    title: raw.title ?? null,
    category: raw.category ?? null,
    description: raw.description ?? null,
    image: raw.image ?? null,
    alt: raw.alt ?? '',
    date: raw.date ?? null,
    status: raw.status ?? null,
    mediaId: raw.mediaId ?? `P-${code}`,
    author: raw.author ?? 'Drobot Dev Team',
    authorAvatar: raw.authorAvatar ?? null,
    views: typeof raw.views === 'number' ? raw.views : 18 + index * 3,
    bookmarked: Boolean(raw.bookmarked),
    featured: Boolean(raw.featured ?? index === 0),
  };
}

function getLocalFallbackData() {
  try {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!saved) return proyectos;

    const parsed = JSON.parse(saved);
    const rawItems = Array.isArray(parsed) ? parsed : parsed?.items;
    const normalizedItems =
      Array.isArray(rawItems) && rawItems.length > 0
        ? rawItems.map(normalizeProject)
        : proyectos.items;

    return {
      ...proyectos,
      ...(Array.isArray(parsed) ? {} : parsed),
      items: normalizedItems,
    };
  } catch {
    return proyectos;
  }
}

export default function Proyectos({ onOpenView }) {
  const titleRef = useRef(null);
  const [data, setData] = useState(() => getLocalFallbackData());
  const [loading, setLoading] = useState(Boolean(API_URL));
  const [error, setError] = useState(null);

  // Sesión y modal de autenticación
  const [currentUser, setCurrentUser] = useState(() => getStoredSession());
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');

  // Estado para edición rápida en local (sin servidor)
  const [isEditingLocal, setIsEditingLocal] = useState(false);
  const [draftJson, setDraftJson] = useState('');
  const [localMessage, setLocalMessage] = useState('');

  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!API_URL) {
      setLoading(false);
      return;
    }

    let active = true;

    async function loadProyectos() {
      try {
        setLoading(true);
        const response = await fetch(API_URL);
        if (!response.ok) {
          throw new Error(`Error ${response.status} al cargar proyectos`);
        }

        const payload = await response.json();
        if (!active) return;

        const rawItems = Array.isArray(payload) ? payload : payload.items;
        const normalizedItems =
          Array.isArray(rawItems) && rawItems.length > 0
            ? rawItems.map(normalizeProject)
            : proyectos.items;

        setData(prev => ({
          ...prev,
          ...(Array.isArray(payload) ? {} : payload),
          items: normalizedItems,
        }));
        setError(null);
      } catch (err) {
        if (active) {
          setError(err.message || 'No se pudieron cargar los proyectos');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProyectos();

    return () => {
      active = false;
    };
  }, []);

  function openAuth(mode) {
    setAuthMode(mode);
    setAuthModalOpen(true);
  }

  function handleLogout() {
    clearStoredSession();
    setCurrentUser(null);
    setLocalMessage('Sesión cerrada.');
  }

  function handleToggleBookmark(projectId) {
    setData(prev => {
      const updatedItems = prev.items.map((item, idx) => {
        const currentId =
          item.id ?? `proyecto-${String(idx + 1).padStart(2, '0')}`;
        if (currentId !== projectId) return item;
        return { ...item, bookmarked: !item.bookmarked };
      });

      const updated = { ...prev, items: updatedItems };
      if (!API_URL) {
        try {
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
        } catch {
          // Ignora errores de cuota en localStorage
        }
      }
      return updated;
    });
  }

  function handleOpenEditor() {
    setDraftJson(JSON.stringify(data.items, null, 2));
    setLocalMessage('');
    setIsEditingLocal(true);
  }

  function handleSaveLocal() {
    try {
      const parsed = JSON.parse(draftJson);
      const rawItems = Array.isArray(parsed) ? parsed : parsed?.items;
      if (!Array.isArray(rawItems)) {
        setLocalMessage('El JSON debe ser un arreglo de proyectos [...]');
        return;
      }

      const normalizedItems = rawItems.map(normalizeProject);
      const updated = {
        ...data,
        ...(Array.isArray(parsed) ? {} : parsed),
        items: normalizedItems,
      };

      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
      setData(updated);
      setLocalMessage('Cambios guardados en localStorage.');
      setIsEditingLocal(false);
    } catch {
      setLocalMessage('JSON inválido. Revisa comas y comillas antes de guardar.');
    }
  }

  function handleResetLocal() {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    setData(proyectos);
    setDraftJson(JSON.stringify(proyectos.items, null, 2));
    setLocalMessage('Restaurado a los datos iniciales de src/data/proyectos.js.');
    setIsEditingLocal(false);
  }

  return (
    <main className="projects-view" aria-labelledby="pj-title">
      <header className="pj-head">
        <div className="pj-topbar">
          <a
            className="pj-back"
            href={hrefFor('comunidad')}
            onClick={event => onOpenView(event, 'comunidad')}
          >
            <ArrowLeft size={18} aria-hidden="true" />
            Comunidad
          </a>

          <div className="pj-auth-bar">
            {currentUser ? (
              <>
                <span className="pj-user-badge">
                  Hola, <strong>{currentUser.name || currentUser.email}</strong>
                </span>
                <button
                  type="button"
                  className="pj-auth-btn"
                  onClick={handleLogout}
                >
                  <LogOut size={15} aria-hidden="true" />
                  Cerrar sesión
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="pj-auth-btn"
                  onClick={() => openAuth('login')}
                >
                  <LogIn size={15} aria-hidden="true" />
                  Iniciar sesión
                </button>
                <button
                  type="button"
                  className="pj-auth-btn is-primary"
                  onClick={() => openAuth('register')}
                >
                  <UserPlus size={15} aria-hidden="true" />
                  Registrarse
                </button>
              </>
            )}
          </div>
        </div>

        <div className="pj-head-grid">
          <div className="pj-head-title-col">
            <p className="eyebrow pj-eyebrow">{data.eyebrow}</p>

            <h1 id="pj-title" ref={titleRef} tabIndex={-1}>
              {data.title}
            </h1>
          </div>

          <div className="pj-head-copy">
            <p className="pj-intro">
              {data.intro} <Provisional />
            </p>
            <p className="pj-note">{data.note}</p>

            <div className="pj-local-actions">
              {!API_URL && (
                <>
                  <button type="button" onClick={handleOpenEditor}>
                    {isEditingLocal ? 'Cerrar editor local' : 'Editar datos locales'}
                  </button>
                  <button type="button" onClick={handleResetLocal}>
                    Restablecer base
                  </button>
                </>
              )}

              {!currentUser && (
                <>
                  <button
                    type="button"
                    className="is-auth-inline"
                    onClick={() => openAuth('login')}
                  >
                    Iniciar sesión
                  </button>
                  <button
                    type="button"
                    className="is-auth-inline is-primary"
                    onClick={() => openAuth('register')}
                  >
                    Registrarse
                  </button>
                </>
              )}
            </div>

            {localMessage && <p className="pj-status">{localMessage}</p>}
          </div>
        </div>
      </header>

      {!API_URL && isEditingLocal && (
        <section className="pj-local-editor" aria-label="Editor local de proyectos">
          <textarea
            rows={14}
            value={draftJson}
            onChange={e => setDraftJson(e.target.value)}
          />
          <div className="pj-local-actions">
            <button type="button" onClick={handleSaveLocal}>
              Guardar en localStorage
            </button>
          </div>
        </section>
      )}

      {loading && <p className="pj-status">Cargando proyectos...</p>}
      {error && !loading && (
        <p className="pj-status pj-error" role="alert">
          {error}
        </p>
      )}

      <ProjectsGallery
        items={data.items}
        onToggleBookmark={handleToggleBookmark}
      />

      <AuthModal
        isOpen={authModalOpen}
        initialMode={authMode}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={user => {
          setCurrentUser(user);
          setLocalMessage(`Sesión iniciada como ${user.name || user.email}.`);
        }}
      />
    </main>
  );
}