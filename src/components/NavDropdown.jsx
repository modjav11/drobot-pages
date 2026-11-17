import { useEffect, useRef } from 'react';
import { ChevronDown } from 'lucide-react';

import { hrefFor } from './useHashView';

/** ¿La ruta actual es `path` o una de sus subpáginas? */
const isWithin = (routeKey, path) =>
  routeKey === path || routeKey.startsWith(`${path}/`);

// Demoras del hover (escritorio con ratón) para evitar parpadeos.
const OPEN_DELAY = 120;
const CLOSE_DELAY = 220;

/**
 * Entrada del menú principal con submenú (patrón «disclosure»).
 * El enlace principal navega; el chevron, un botón hermano (nunca dentro
 * del enlace), abre y cierra el panel.
 *
 * Escritorio: hover con demora, teclado (Enter/Espacio/↓) y clic.
 * Móvil: acordeón dentro del menú hamburguesa, sin hover.
 */
export default function NavDropdown({
  item,
  routeKey,
  open,
  mobile,
  onOpen,
  onClose,
  onToggle,
  onNavigate,
}) {
  const timer = useRef(0);
  const panelRef = useRef(null);
  const focusFirst = useRef(false);

  const panelId = `site-submenu-${item.id}`;
  // `routeKey` es la ruta completa («academia/modulos»,
  // «rutas-estudio/secundaria»): las subpáginas de un hijo también lo
  // marcan como activo.
  const childActive = item.children.some(child =>
    isWithin(routeKey, child.path)
  );

  useEffect(() => () => clearTimeout(timer.current), []);

  // ↓ en el chevron: abre y lleva el foco al primer enlace.
  useEffect(() => {
    if (!open || !focusFirst.current) return;

    focusFirst.current = false;
    panelRef.current?.querySelector('a')?.focus();
  }, [open]);

  function schedule(callback, delay) {
    clearTimeout(timer.current);
    timer.current = setTimeout(callback, delay);
  }

  function handlePointerEnter(event) {
    if (mobile || event.pointerType !== 'mouse') return;
    schedule(onOpen, OPEN_DELAY);
  }

  function handlePointerLeave(event) {
    if (mobile || event.pointerType !== 'mouse') return;
    schedule(onClose, CLOSE_DELAY);
  }

  function handleChevronKeyDown(event) {
    if (event.key !== 'ArrowDown') return;

    event.preventDefault();
    focusFirst.current = true;

    if (open) {
      focusFirst.current = false;
      panelRef.current?.querySelector('a')?.focus();
    } else {
      onOpen();
    }
  }

  // En escritorio, el panel se cierra cuando el foco sale de la entrada.
  function handleBlur(event) {
    if (mobile || !open) return;

    if (!event.currentTarget.contains(event.relatedTarget)) onClose();
  }

  return (
    <li
      className={[
        'site-nav-item',
        'has-submenu',
        open && 'is-expanded',
        childActive && 'is-section-active',
      ].filter(Boolean).join(' ')}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onBlur={handleBlur}
    >
      <div className="site-nav-row">
        <a
          className="site-nav-link"
          href={hrefFor(item.path)}
          aria-current={routeKey === item.path ? 'page' : undefined}
          onClick={event => {
            // Un hover pendiente no debe reabrir el panel tras navegar.
            clearTimeout(timer.current);
            onNavigate(event, item.path);
          }}
        >
          {item.label}
        </a>

        <button
          type="button"
          className="site-nav-chevron"
          aria-expanded={open}
          aria-controls={panelId}
          aria-haspopup="true"
          aria-label={`Submenú de ${item.label}`}
          onClick={() => {
            clearTimeout(timer.current);
            onToggle();
          }}
          onKeyDown={handleChevronKeyDown}
        >
          <ChevronDown size={16} strokeWidth={2.2} aria-hidden="true" />
        </button>
      </div>

      <div
        ref={panelRef}
        id={panelId}
        className="site-submenu"
      >
        <ul className="site-submenu-list">
          {item.children.map(child => {
            const Icon = child.icon;

            return (
              <li key={child.path}>
                <a
                  className="site-submenu-link"
                  href={hrefFor(child.path)}
                  aria-current={
                    isWithin(routeKey, child.path) ? 'page' : undefined
                  }
                  onClick={event => {
                    clearTimeout(timer.current);
                    onNavigate(event, child.path);
                  }}
                >
                  <span className="site-submenu-icon" aria-hidden="true">
                    <Icon size={20} strokeWidth={1.6} />
                  </span>

                  <span className="site-submenu-text">
                    <span className="site-submenu-label">{child.label}</span>
                    <span className="site-submenu-note">{child.note}</span>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </li>
  );
}
