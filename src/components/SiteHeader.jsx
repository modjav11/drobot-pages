import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BadgeCheck,
  Boxes,
  FolderKanban,
  LayoutGrid,
  Menu,
  Route,
  X,
} from 'lucide-react';

import NavDropdown from './NavDropdown';
import { hrefFor } from './useHashView';
import './SiteHeader.css';

// Menú principal. `section`: ancla de Inicio; `path`: vista de la SPA.
// Contacto es el botón destacado, fuera de esta lista.
const NAV = [
  { id: 'nosotros', label: 'Nosotros', section: 'acerca' },
  {
    id: 'productos',
    label: 'Productos',
    path: 'productos',
    children: [
      {
        path: 'kits-robotica',
        label: 'Kits de robótica',
        note: 'Catálogo de kits',
        icon: Boxes,
      },
    ],
  },
  {
    id: 'academia',
    label: 'Academia',
    path: 'academia',
    children: [
      {
        path: 'academia/modulos',
        label: 'Módulos',
        note: 'Catálogo de aprendizaje',
        icon: LayoutGrid,
      },
      {
        path: 'rutas-estudio',
        label: 'Rutas de estudio',
        note: 'De secundaria a nivel profesional',
        icon: Route,
      },
      {
        path: 'academia/certificaciones',
        label: 'Certificaciones',
        note: 'Información en preparación',
        icon: BadgeCheck,
      },
    ],
  },
  {
    id: 'comunidad',
    label: 'Comunidad',
    path: 'comunidad',
    children: [
      {
        path: 'proyectos',
        label: 'Proyectos',
        note: 'Proyectos de la comunidad',
        icon: FolderKanban,
      },
    ],
  },
];

// Secciones de Inicio que observa el resaltado por desplazamiento.
const SPY_IDS = ['inicio', 'acerca', 'servicios', 'comunidad', 'conectemos'];

// Debe coincidir con el breakpoint de SiteHeader.css.
const MOBILE_QUERY = '(max-width: 1023px)';

export default function SiteHeader({
  view = 'home',
  routeKey = 'home',
  onNavigate,
  onOpenView,
}) {
  const [open, setOpen] = useState(false);
  const [submenu, setSubmenu] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [current, setCurrent] = useState('inicio');
  const [mobile, setMobile] = useState(
    () => window.matchMedia(MOBILE_QUERY).matches
  );

  // Fuera de Inicio ninguna sección está activa.
  const section = view === 'home' ? current : null;

  const headerRef = useRef(null);
  const toggleRef = useRef(null);
  const firstLinkRef = useRef(null);

  // Sombra ligera cuando la página deja de estar en la parte superior.
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);

    update();
    window.addEventListener('scroll', update, { passive: true });

    return () => window.removeEventListener('scroll', update);
  }, []);

  // Marca la sección que ocupa la franja central de la ventana.
  useEffect(() => {
    const sections = SPY_IDS
      .map(id => document.getElementById(id))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) setCurrent(entry.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );

    sections.forEach(section => observer.observe(section));

    return () => observer.disconnect();
  }, []);

  // Escritorio ↔ móvil: se cierran el menú y los submenús.
  useEffect(() => {
    const query = window.matchMedia(MOBILE_QUERY);
    const update = () => {
      setMobile(query.matches);
      setSubmenu(null);
      if (!query.matches) setOpen(false);
    };

    query.addEventListener('change', update);

    return () => query.removeEventListener('change', update);
  }, []);

  // Cualquier cambio de vista cierra los submenús.
  useEffect(() => {
    setSubmenu(null);
  }, [routeKey]);

  // Al abrir el menú móvil, el foco pasa al primer enlace.
  useEffect(() => {
    if (open) firstLinkRef.current?.focus();
    else setSubmenu(null);
  }, [open]);

  // Escape y clic fuera: cierran primero el submenú y después el menú.
  useEffect(() => {
    if (!open && !submenu) return;

    function handleKeyDown(event) {
      if (event.key !== 'Escape') return;

      if (submenu) {
        const chevron = headerRef.current?.querySelector(
          `[aria-controls="site-submenu-${submenu}"]`
        );

        setSubmenu(null);
        chevron?.focus();
        return;
      }

      setOpen(false);
      toggleRef.current?.focus();
    }

    function handlePointerDown(event) {
      if (headerRef.current?.contains(event.target)) return;

      setSubmenu(null);
      setOpen(false);
    }

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [open, submenu]);

  // Cierra el menú cuando el foco sale de la cabecera (Tab o navegación).
  function handleBlur(event) {
    if (headerRef.current?.contains(event.relatedTarget)) return;

    setOpen(false);
    setSubmenu(null);
  }

  function go(event, id) {
    setOpen(false);
    setSubmenu(null);
    onNavigate(event, id);
  }

  function openView(event, path) {
    // Si el menú móvil está abierto, el foco se guarda en el botón visible
    // para restaurarlo al volver a Inicio.
    if (open) toggleRef.current?.focus();

    setOpen(false);
    setSubmenu(null);
    onOpenView(event, path);
  }

  return (
    <header
      ref={headerRef}
      className={[
        'site-header',
        scrolled && 'is-scrolled',
        open && 'is-open',
      ].filter(Boolean).join(' ')}
      onBlur={handleBlur}
    >
      <div className="site-header-inner">
        <a
          className="site-brand"
          href="#inicio"
          onClick={event => go(event, 'inicio')}
          aria-label="Drobot, inicio"
        >
          <span className="site-brand-logo" aria-hidden="true" />
        </a>

        <button
          ref={toggleRef}
          type="button"
          className="site-menu-toggle"
          aria-expanded={open}
          aria-controls="site-menu"
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          onClick={() => setOpen(value => !value)}
        >
          {open ? (
            <X size={24} aria-hidden="true" />
          ) : (
            <Menu size={24} aria-hidden="true" />
          )}
        </button>

        <nav
          id="site-menu"
          className="site-nav"
          aria-label="Principal"
        >
          <ul className="site-nav-list">
            {NAV.map((item, index) => {
              if (item.children) {
                return (
                  <NavDropdown
                    key={item.id}
                    item={item}
                    routeKey={routeKey}
                    open={submenu === item.id}
                    mobile={mobile}
                    onOpen={() => setSubmenu(item.id)}
                    onClose={() =>
                      setSubmenu(value => (value === item.id ? null : value))
                    }
                    onToggle={() =>
                      setSubmenu(value => (value === item.id ? null : item.id))
                    }
                    onNavigate={openView}
                  />
                );
              }

              return (
                <li className="site-nav-item" key={item.id}>
                  <a
                    ref={index === 0 ? firstLinkRef : undefined}
                    className="site-nav-link"
                    href={`#${item.section}`}
                    aria-current={
                      section === item.section ? 'location' : undefined
                    }
                    onClick={event => go(event, item.section)}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>

          {/* Abre la vista Contacto (#/contacto) dentro de la SPA. */}
          <a
            className="site-nav-cta"
            href={hrefFor('contacto')}
            aria-current={view === 'contacto' ? 'page' : undefined}
            onClick={event => openView(event, 'contacto')}
          >
            Contacto
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        </nav>
      </div>
    </header>
  );
}
