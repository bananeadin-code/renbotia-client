import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore.js';
import { Button } from '../ui/index.jsx';
import { Logo } from '../ui/Logo.jsx';
import { ThemeToggle } from '../ui/ThemeToggle.jsx';
import { Icon } from '../ui/Icon.jsx';
import { LandingFooter } from '../landing/LandingFooter.jsx';

const NAV_LINKS = [
  { to: '/soluciones', label: 'Soluciones' },
  { to: '/precios', label: 'Precios' },
  { to: '/blog', label: 'Blog' },
  { to: '/status', label: 'Estado' },
];

/**
 * Barra de navegación pública. En desktop los links van en línea; en móvil se
 * recogen en un menú (hamburguesa), y el toggle de tema queda en la esquina.
 */
export function PublicNav() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    // Diseño Figma: píldora flotante (igual a la de la portada) en todo el sitio.
    <header className="site-container sticky top-3 z-30 pb-1 sm:top-4">
      <nav className="flex items-center justify-between rounded-xl border border-line bg-surface/95 py-2 pl-3 pr-2 shadow-[0_10px_30px_-14px_rgba(7,17,26,0.28)] backdrop-blur-md">
        <Link to="/" aria-label="RenBotIA — inicio" onClick={close}>
          <Logo size={30} />
        </Link>

        {/* Desktop */}
        <div className="hidden items-center gap-1 sm:flex sm:gap-2">
          {NAV_LINKS.map((l) => (
            // NavLink marca la sección actual con aria-current="page" (también en
            // subpáginas: /soluciones/..., /blog/...). El subrayado vive en .nav-link.
            <NavLink key={l.to} to={l.to} className="nav-link">
              {l.label}
            </NavLink>
          ))}
          {isAuthenticated ? (
            <Link to="/dashboard">
              <Button>Ir al panel</Button>
            </Link>
          ) : (
            <>
              <NavLink to="/login" className="nav-link">
                Entrar
              </NavLink>
              <Link to="/registro">
                <Button>Crear cuenta</Button>
              </Link>
            </>
          )}
          <div className="ml-1 border-l border-line pl-1.5">
            <ThemeToggle />
          </div>
        </div>

        {/* Móvil: hamburguesa + toggle en la esquina */}
        <div className="flex items-center gap-1 sm:hidden">
          <button
            onClick={() => setOpen((v) => !v)}
            className="rounded-lg p-2 text-fg hover:bg-surface2"
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={open}
          >
            <Icon name={open ? 'x' : 'menu'} size={24} />
          </button>
          <ThemeToggle />
        </div>
      </nav>

      {/* Panel del menú móvil */}
      {open && (
        <div className="mt-2 animate-scale-in rounded-xl border border-line bg-surface px-4 py-3 shadow-pop sm:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} onClick={close} className="nav-link-mobile">
                {l.label}
              </NavLink>
            ))}
          </div>
          <div className="mt-3 flex flex-col gap-2 border-t border-line pt-3">
            {isAuthenticated ? (
              <Link to="/dashboard" onClick={close}>
                <Button className="w-full">Ir al panel</Button>
              </Link>
            ) : (
              <>
                <Link to="/login" onClick={close}>
                  <Button variant="secondary" className="w-full">
                    Entrar
                  </Button>
                </Link>
                <Link to="/registro" onClick={close}>
                  <Button className="w-full">Crear cuenta</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

/**
 * Footer de todo el sitio público: el mismo del diseño de la portada (olas con
 * burbujas y tarjeta con enlaces), sin el CTA grande.
 */
export function PublicFooter() {
  return (
    <div className="mt-16">
      <LandingFooter showCta={false} />
    </div>
  );
}
