import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore.js';
import { LogoMark } from '../ui/Logo.jsx';
import { ThemeToggle } from '../ui/ThemeToggle.jsx';
import { Icon } from '../ui/Icon.jsx';

// Anclas de la portada (cada sección tiene su id).
const LINKS = [
  { href: '#pruebalo', label: 'Simulador' },
  { href: '#beneficios', label: 'Beneficios' },
  { href: '#recorrido', label: 'Recorrido' },
  { href: '#soluciones', label: 'Soluciones' },
  { href: '#precios', label: 'Precios' },
  { href: '#faq', label: 'FAQ' },
];

/**
 * Navegación de la portada (diseño Figma): píldora blanca flotante sobre el hero
 * oscuro, que se queda fija arriba al hacer scroll. En móvil, menú desplegable.
 * El resto del sitio público sigue usando PublicNav.
 */
export function LandingNav() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const cta = isAuthenticated
    ? { to: '/dashboard', label: 'Ir al panel' }
    : { to: '/registro', label: 'Empezar gratis' };

  return (
    <header className="site-container sticky top-3 z-40 -mb-[68px] sm:top-4">
      <nav
        aria-label="Principal"
        className="flex items-center justify-between gap-3 rounded-xl border border-white/70 bg-white/95 py-2 pl-3 pr-2 shadow-[0_10px_30px_-12px_rgba(7,17,26,0.35)] backdrop-blur-md dark:border-white/10 dark:bg-night-700/90"
      >
        <Link to="/" aria-label="RenBotIA — inicio" onClick={close} className="flex items-center gap-2">
          <LogoMark size={30} />
          <span className="font-display text-[17px] font-bold tracking-tight text-lp-ink">
            RenBot<span className="text-lp-deep">IA</span>
          </span>
        </Link>

        {/* Desktop */}
        <div className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-md px-3 py-2 text-[13px] font-semibold text-lp-ink/80 transition hover:bg-lp-mint hover:text-lp-ink"
            >
              {l.label}
            </a>
          ))}
          {!isAuthenticated && (
            <Link
              to="/login"
              className="rounded-md px-3 py-2 text-[13px] font-semibold text-lp-ink/80 transition hover:bg-lp-mint hover:text-lp-ink"
            >
              Entrar
            </Link>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          <Link
            to={cta.to}
            className="hidden items-center gap-1 rounded-[7px] bg-night px-4 py-2.5 text-[13px] font-bold text-white transition hover:bg-night-600 dark:bg-[#12a97f] dark:text-night dark:hover:bg-[#22b98a] sm:inline-flex"
          >
            {cta.label} <span aria-hidden="true">↗</span>
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="rounded-lg p-2 text-lp-ink hover:bg-lp-mint lg:hidden"
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={open}
          >
            <Icon name={open ? 'x' : 'menu'} size={22} />
          </button>
        </div>
      </nav>

      {/* Menú móvil */}
      {open && (
        <div className="mt-2 animate-scale-in rounded-xl border border-lp-line bg-lp-card p-3 shadow-pop lg:hidden">
          <div className="grid grid-cols-2 gap-1">
            {LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={close}
                className="rounded-lg px-3 py-2.5 text-sm font-semibold text-lp-ink hover:bg-lp-mint"
              >
                {l.label}
              </a>
            ))}
          </div>
          <div className="mt-3 flex flex-col gap-2 border-t border-lp-line pt-3">
            {!isAuthenticated && (
              <Link
                to="/login"
                onClick={close}
                className="rounded-lg border border-lp-line px-4 py-2.5 text-center text-sm font-semibold text-lp-ink"
              >
                Entrar
              </Link>
            )}
            <Link
              to={cta.to}
              onClick={close}
              className="rounded-lg bg-[#0a6b4f] px-4 py-2.5 text-center text-sm font-bold text-white"
            >
              {cta.label}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
