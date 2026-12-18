import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getConsent, setConsent } from '../../lib/consent.js';
import { LogoMark } from './Logo.jsx';

// Páginas que deben poder leerse ANTES de decidir: ahí el aviso no bloquea.
const READABLE = ['/privacidad', '/terminos', '/eliminar-datos'];

/**
 * Aviso de cookies: pide una decisión antes de seguir (ventana modal), con las
 * dos opciones igual de a la mano: "Aceptar y continuar" o "Solo necesarias"
 * (deja fuera la medición con cookies de Meta y Google). Se puede cambiar
 * después desde "Preferencias de cookies" en el pie de página.
 *
 * - Modal nativo (<dialog> + showModal): bloquea la página, atrapa el foco y no
 *   se cierra con Escape ni tocando fuera (hay que elegir).
 * - En el aviso de privacidad, términos y eliminación de datos NO bloquea
 *   (popover manual, como antes): la persona puede leerlos antes de decidir.
 * - Nunca aparece en el chat incrustado en sitios de clientes (/w/…).
 */
export function CookieBanner() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(() => getConsent() === null);

  useEffect(() => {
    const reopen = () => setOpen(true);
    window.addEventListener('rb:consent-open', reopen);
    return () => window.removeEventListener('rb:consent-open', reopen);
  }, []);

  const ref = useRef(null);
  const acceptRef = useRef(null);
  const visible = open && !pathname.startsWith('/w/');
  const modal = !READABLE.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  useEffect(() => {
    const d = ref.current;
    if (!visible || !d) return undefined;
    if (modal) {
      if (!d.open) d.showModal();
      // El foco inicial va a la acción principal (no al enlace del aviso).
      acceptRef.current?.focus({ preventScroll: true });
    } else if (typeof d.showPopover === 'function') d.showPopover();
    else d.show();
    // Escape no cierra: hay que elegir una opción.
    const block = (e) => e.preventDefault();
    d.addEventListener('cancel', block);
    return () => {
      d.removeEventListener('cancel', block);
      if (typeof d.hidePopover === 'function' && d.matches(':popover-open')) d.hidePopover();
      else if (d.open) d.close();
    };
  }, [visible, modal]);

  if (!visible) return null;

  const choose = (ads) => {
    setConsent(ads);
    setOpen(false);
  };

  return (
    <dialog
      key={modal ? 'modal' : 'popover'}
      ref={ref}
      popover={modal ? undefined : 'manual'}
      aria-labelledby="cookie-title"
      aria-describedby="cookie-desc"
      className={
        modal
          ? 'm-auto w-[calc(100%-2rem)] max-w-[30rem] rounded-2xl border border-line bg-surface p-6 text-fg shadow-pop backdrop:bg-night/60 backdrop:backdrop-blur-[2px] sm:p-7'
          : 'fixed inset-x-3 bottom-3 top-auto z-[80] mx-auto h-auto w-auto max-w-3xl rounded-xl border border-line bg-surface p-4 text-fg shadow-pop sm:inset-x-4 sm:bottom-4'
      }
    >
      <div className="flex items-center gap-3">
        <LogoMark size={30} />
        <h2 id="cookie-title" className="text-lg font-bold text-fg">
          Tu privacidad, tu decisión
        </h2>
      </div>
      <p id="cookie-desc" className="mt-3 text-[14.5px] leading-relaxed text-muted">
        Usamos cookies necesarias para que el sitio funcione. Si aceptas, también usamos cookies de Meta y Google para
        saber qué anuncios funcionan: eso nos ayuda a mantener el plan gratis y a mejorar RenBotIA. No vendemos tus datos
        y puedes cambiar tu decisión cuando quieras.{' '}
        <Link to="/privacidad" className="font-medium text-brand-700 underline underline-offset-2 dark:text-brand-300">
          Aviso de privacidad
        </Link>
      </p>
      <div className={`mt-5 flex flex-col gap-2.5 ${modal ? '' : 'sm:flex-row sm:justify-end'}`}>
        <button
          ref={acceptRef}
          type="button"
          onClick={() => choose(true)}
          className="min-h-[48px] rounded-xl bg-brand-700 px-5 text-[15px] font-semibold text-white transition hover:bg-brand-800"
        >
          Aceptar y continuar
        </button>
        <button
          type="button"
          onClick={() => choose(false)}
          className="min-h-[48px] rounded-xl border border-line px-5 text-[15px] font-medium text-fg transition hover:bg-surface2"
        >
          Solo necesarias
        </button>
      </div>
    </dialog>
  );
}
