import { useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ArrowDown,
  Instagram,
  Facebook,
} from 'lucide-react';

import SiteHeader from './SiteHeader';
import Servicios from './Servicios';
import Perspectiva from './Perspectiva';
import Comunidad from './Comunidad';
import Contacto from './Contacto';
import ServicesCarousel from './ServicesCarousel';
import InstagramGallery from './InstagramGallery';
import KitsRobotica from './KitsRobotica';
import KitDetail from './kits/KitDetail';
import Academia from './Academia';
import Cursos from './Cursos';
import Certificaciones from './Certificaciones';
import RutasEstudio from './RutasEstudio';
import Proyectos from './Proyectos';
import ProjectDetail from './proyectos/ProjectDetail';
import StudyLevelDetail from './routes/StudyLevelDetail';
import { hrefFor, routePath } from './useHashView';
import { content } from '../data/content';
import { studyLevels } from '../data/rutasEstudio';
import { findKit } from '../data/kitsRobotica';
import { findProject } from '../data/proyectos';

export default function Overlay({
  scrollElement,
  onMeasure,
  reducedMotion = false,
  view = 'home',
  route = { view: 'home' },
  goTo,
}) {
  const root = useRef(null);

  // Contacto se monta la primera vez que se visita y después permanece
  // montada (oculta) para conservar lo que la persona haya escrito.
  const [contactVisited, setContactVisited] = useState(view === 'contacto');

  if (view === 'contacto' && !contactVisited) setContactVisited(true);

  useLayoutEffect(() => {
    if (!onMeasure || !scrollElement || !root.current) return;

    function measure() {
      const height = scrollElement.clientHeight;

      if (height > 0) {
        onMeasure(
          Math.max(1, root.current.scrollHeight / height)
        );
      }
    }

    const observer = new ResizeObserver(measure);

    observer.observe(root.current);
    observer.observe(scrollElement);
    measure();

    return () => observer.disconnect();
  }, [scrollElement, onMeasure]);

  function navigate(event, id) {
    // «Contacto» es una vista propia (#/contacto), no una sección de Inicio.
    if (id === 'contacto') {
      event.preventDefault();
      goTo('contacto');
      return;
    }

    // Desde otra vista se vuelve a Inicio y se muestra la sección pedida.
    if (view !== 'home') {
      event.preventDefault();
      goTo('home', id);
      return;
    }

    const section = root.current?.querySelector(`#${id}`);

    if (!section) return;

    event.preventDefault();

    const behavior = reducedMotion ? 'instant' : 'smooth';

    if (scrollElement) {
      const sectionRect = section.getBoundingClientRect();
      const containerRect = scrollElement.getBoundingClientRect();

      scrollElement.scrollTo({
        top:
          scrollElement.scrollTop +
          sectionRect.top -
          containerRect.top -
          scrollElement.clientTop,
        behavior,
      });
    } else {
      section.scrollIntoView({
        behavior,
        block: 'start',
      });
    }

    section.focus({ preventScroll: true });
  }

  // Abre una vista de la SPA: 'productos', 'rutas-estudio/secundaria'…
  function openView(event, path) {
    event.preventDefault();
    goTo(path);
  }

  const level = studyLevels.find(item => item.slug === route.level);
  const kit = route.product ? findKit(route.product) : null;
  const project = route.project ? findProject(route.project) : null;

  return (
    <>
      <SiteHeader
        view={view}
        routeKey={routePath(route)}
        onNavigate={navigate}
        onOpenView={openView}
      />

      {/* Inicio permanece montado para conservar su estado. */}
      <main
        className="overlay"
        ref={root}
        hidden={view !== 'home'}
      >
        <section
          id="inicio"
          className="section hero"
          tabIndex={-1}
        >
          <div className="copy">
            <p className="eyebrow">
              DRONES · TECNOLOGÍA · PERSPECTIVA
            </p>

            <h1>{content.hero.title}</h1>

            <p className="lead">
              {content.hero.subtitle}
            </p>

            <a
              className="button"
              href="#/contacto"
              onClick={event => openView(event, 'contacto')}
            >
              Hablemos de tu proyecto
              <ArrowUpRight size={20} aria-hidden="true" />
            </a>
          </div>

          <div
            id="drone-anchor"
            className="hero-drone-space"
            aria-hidden="true"
          />

          <a
            className="scroll-hint"
            href="#acerca"
            onClick={event => navigate(event, 'acerca')}
          >
            <ArrowDown size={18} aria-hidden="true" />
            Explora Drobot
          </a>

          <span className="section-number">
            01 / 04
          </span>
        </section>

        <section
          id="acerca"
          className="section about"
          tabIndex={-1}
        >
          <div className="copy">
            <p className="eyebrow">
              02 / NOSOTROS
            </p>

            <h2>{content.about.title}</h2>

            <p className="lead">
              {content.about.description}
            </p>

            <div>
              <a
                className="text-link"
                href="#servicios"
                onClick={event => navigate(event, 'servicios')}
              >
                Descubre lo que hacemos
                <ArrowDown size={18} aria-hidden="true" />
              </a>
            </div>
          </div>

          <div
            id="drone-anchor-about"
            className="about-drone-space"
            aria-hidden="true"
          />
        </section>

        <Perspectiva onOpenView={openView} />

        <section
          id="servicios"
          className="section services"
          tabIndex={-1}
        >
          <p className="eyebrow">
            03 / NUESTROS PRODUCTOS
          </p>

          <h2>
            Posibilidades
            <br />
            sin límites.
          </h2>

          <ServicesCarousel reducedMotion={reducedMotion} />

          <div>
            <a
              className="text-link"
              href={hrefFor('productos')}
              onClick={event => openView(event, 'productos')}
            >
              Ver la galería de productos
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          </div>
        </section>

        {/* Acceso a la vista Comunidad (#/comunidad). */}
        <section
          id="comunidad"
          className="section community"
          tabIndex={-1}
          aria-labelledby="comunidad-title"
        >
          <p className="eyebrow">COMUNIDAD</p>

          <h2 id="comunidad-title">Comunidad</h2>

          <div>
            <a
              className="text-link"
              href="#/comunidad"
              onClick={event => openView(event, 'comunidad')}
            >
              Conoce Comunidad Drobot
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          </div>
        </section>

        {/* «Drobot en movimiento.»: galería de Instagram (Fase 10), justo
            antes de «Conectemos», que no cambia. */}
        <InstagramGallery />

        {/* Apartado «Conectemos» de Inicio. Solo cambia su identificador
            (antes «contacto») para no confundirse con la vista #/contacto. */}
        <section
          id="conectemos"
          className="section contact"
          tabIndex={-1}
        >
          <div className="copy">
            <p className="eyebrow">
              04 / CONECTEMOS
            </p>

            <h2>
              Tu próxima idea.
              <br />
              <em>Más alto.</em>
            </h2>

            <p className="lead">
              Cuéntanos qué tienes en mente.
            </p>

            <div className="socials">
              <a
                href={content.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Instagram aria-hidden="true" />
                Instagram
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>

              <a
                href={content.socials.facebook}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Facebook aria-hidden="true" />
                Facebook
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
          </div>

          <div
            id="drone-anchor-contact"
            className="contact-drone-space"
            aria-hidden="true"
          />

          <footer>
            <a
              className="brand"
              href="#inicio"
              onClick={event => navigate(event, 'inicio')}
              aria-label="Drobot, inicio"
            >
              <img
                className="brand-logo"
                src="/drobot-logo.PNG"
                alt="Drobot — soluciones en ingeniería y tecnologías"
              />
            </a>

            <p>
              © {new Date().getFullYear()} Drobot.
            </p>

            <a
              href="#inicio"
              onClick={event => navigate(event, 'inicio')}
            >
              Volver arriba ↑
            </a>
          </footer>
        </section>

      </main>

      {view === 'productos' && (
        <Servicios onNavigate={navigate} />
      )}

      {/* Trayectoria (antigua #/nosotros) ya no es destino de navegación;
          sus archivos y RoutePlaceholder se conservan sin uso hasta la
          limpieza final. */}
      {view === 'kits-robotica' && !kit && (
        <KitsRobotica onOpenView={openView} />
      )}

      {/* La clave reinicia la ficha (foco, imagen y variante) por kit. */}
      {view === 'kits-robotica' && kit && (
        <KitDetail key={kit.id} kit={kit} onOpenView={openView} />
      )}

      {/* Academia: portada de acceso y sus páginas. Módulos reutiliza la
          antigua vista Cursos (#/cursos redirige a #/academia/modulos). */}
      {view === 'academia' && !route.page && (
        <Academia onOpenView={openView} />
      )}

      {view === 'academia' && route.page === 'modulos' && (
        <Cursos onOpenView={openView} />
      )}

      {view === 'academia' && route.page === 'certificaciones' && (
        <Certificaciones onOpenView={openView} />
      )}

      {view === 'rutas-estudio' && !level && (
        <RutasEstudio onOpenView={openView} />
      )}

      {/* La clave reinicia la vista (foco y selección) al cambiar de nivel. */}
      {view === 'rutas-estudio' && level && (
        <StudyLevelDetail
          key={level.id}
          level={level}
          onOpenView={openView}
        />
      )}

      {view === 'comunidad' && (
        <Comunidad onNavigate={navigate} />
      )}

      {view === 'proyectos' && !project && (
        <Proyectos onOpenView={openView} />
      )}

      {/* La clave reinicia la ficha (foco y fotografía activa) por proyecto. */}
      {view === 'proyectos' && project && (
        <ProjectDetail
          key={project.id}
          project={project}
          onOpenView={openView}
        />
      )}

      {contactVisited && (
        <Contacto active={view === 'contacto'} />
      )}
    </>
  );
}