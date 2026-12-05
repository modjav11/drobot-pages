import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, LogIn, LogOut, UserPlus } from 'lucide-react';

import AuthModal from './auth/AuthModal';
import { clearStoredSession, getStoredSession } from './auth/authService';

import ProjectsGallery from './proyectos/ProjectsGallery';
import { useSavedProjects } from './proyectos/useSavedProjects';
import { Provisional } from './comunidad/shared';
import { hrefFor } from './useHashView';
import { proyectos, publishedProjects } from '../data/proyectos';
import './Proyectos.css';

// Vista Proyectos (#/proyectos): portafolio de proyectos con tutorial
// propio (#/proyectos/:slug). Se abre desde el submenú de Comunidad.
//
// Cuentas de usuario: la barra «Iniciar sesión / Registrarse» siempre está
// visible y usa el servicio configurado en VITE_API_AUTH_URL
// (auth/authService.js). Sin él, el formulario informa de que las cuentas
// aún no están disponibles; no se simulan sesiones.
//
// Publicación de proyectos por los usuarios: pendiente de un servicio de
// almacenamiento. Hoy se publican en data/proyectos.js y se reciben
// mediante Contacto.
export default function Proyectos({ onOpenView }) {
  const titleRef = useRef(null);
  const items = publishedProjects();
  const { saved, toggle, available } = useSavedProjects();

  const [session, setSession] = useState(getStoredSession);
  const [authMode, setAuthMode] = useState(null);
  const userName = session?.user.name || session?.user.email;

  function logout() {
    clearStoredSession();
    setSession(null);
  }

  // Al entrar en la vista, el foco pasa al título.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, []);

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
            {session ? (
              <>
                <span className="pj-user-badge">
                  Hola, <strong>{userName}</strong>
                </span>
                <button type="button" className="pj-auth-btn" onClick={logout}>
                  <LogOut size={15} aria-hidden="true" />
                  Cerrar sesión
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="pj-auth-btn"
                  aria-haspopup="dialog"
                  onClick={() => setAuthMode('login')}
                >
                  <LogIn size={15} aria-hidden="true" />
                  Iniciar sesión
                </button>
                <button
                  type="button"
                  className="pj-auth-btn is-primary"
                  aria-haspopup="dialog"
                  onClick={() => setAuthMode('register')}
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
            <p className="eyebrow pj-eyebrow">{proyectos.eyebrow}</p>

            <h1 id="pj-title" ref={titleRef} tabIndex={-1}>
              {proyectos.title}
            </h1>
          </div>

          <div className="pj-head-copy">
            <p className="pj-intro">
              {proyectos.intro} <Provisional />
            </p>
            <p className="pj-note">{proyectos.note}</p>
          </div>
        </div>
      </header>

      <ProjectsGallery
        items={items}
        onOpenView={onOpenView}
        savedSlugs={saved}
        onToggleSave={toggle}
        saveAvailable={available}
      />

      <aside className="pj-share" aria-labelledby="pj-share-title">
        <div>
          <h2 id="pj-share-title">{proyectos.share.title}</h2>
          <p>{proyectos.share.text}</p>
        </div>

        <a
          className="pj-share-cta"
          href={hrefFor('contacto')}
          onClick={event => onOpenView(event, 'contacto')}
        >
          {proyectos.share.cta}
          <ArrowUpRight size={18} aria-hidden="true" />
        </a>
      </aside>

      <AuthModal
        isOpen={authMode !== null}
        initialMode={authMode ?? 'login'}
        onClose={() => setAuthMode(null)}
        onAuthSuccess={setSession}
      />
    </main>
  );
}
