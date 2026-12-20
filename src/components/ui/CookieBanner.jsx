import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getConsent, setConsent } from '../../lib/consent.js';

// Páginas que deben poder leerse ANTES de decidir: ahí el aviso no bloquea.
// La demo que se le manda a un prospecto tampoco: lo primero que ve es su asistente.
const READABLE = ['/privacidad', '/terminos', '/eliminar-datos', '/demo'];

/**
 * Aviso de cookies: pide una decisión antes de seguir (ventana modal), con las
 * dos opciones igual de a la mano: "Aceptar" o "Solo necesarias"
 * (deja fuera la medición con cookies de Meta y Google). Se puede cambiar
 * después desde "Preferencias de cookies" en el pie de página.
 *
 * - Modal nativo (<dialog> + showModal): bloquea la página, atrapa el foco y no
 *   se cierra con Escape ni tocando fuera (hay que elegir).
 * - En el aviso de privacidad, términos, eliminación de datos y /demo/… NO bloquea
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
  // En la demo para un prospecto, una franja corta: que lo primero que vea sea su asistente.
  const compact = pathname.startsWith('/demo/');

  useEffect(() => {
    const d = ref.current;
    if (!visible || !d) return undefined;
    if (modal) {
      if (!d.open) d.showModal();
      // El foco inicial va a la acción principal (no al enlace del aviso).
      acceptRef.current?.focus({ preventScroll: true });
    } else {
      if (typeof d.showPopover === 'function') d.showPopover();
      else d.show();
      // Sin bloquear tampoco se roba el foco de la página.
      if (d.contains(document.activeElement)) document.activeElement.blur();
    }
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
          : `fixed inset-x-3 bottom-3 top-auto z-[80] mx-auto h-auto w-auto max-w-3xl rounded-xl border border-line bg-surface text-fg shadow-pop sm:inset-x-4 sm:bottom-4 ${compact ? 'p-3' : 'p-4'}`
      }
    >
      {compact ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p id="cookie-desc" className="text-[13.5px] leading-snug text-muted">
            <strong id="cookie-title" className="font-semibold text-fg">Aviso de cookies.</strong> Usamos cookies propias y de
            terceros (Meta y Google) para que el sitio funcione y para medir su uso.{' '}
            <Link to="/privacidad" className="font-medium text-brand-700 underline underline-offset-2 dark:text-brand-300">
              Aviso de privacidad
            </Link>
          </p>
          <div className="grid shrink-0 grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => choose(true)}
              className="min-h-[44px] rounded-xl bg-brand-700 px-4 text-sm font-semibold text-white transition hover:bg-brand-800"
            >
              Aceptar
            </button>
            <button
              type="button"
              onClick={() => choose(false)}
              className="min-h-[44px] rounded-xl border border-line px-4 text-sm font-medium text-fg transition hover:bg-surface2"
            >
              Solo necesarias
            </button>
          </div>
        </div>
      ) : (
        <>
          <h2 id="cookie-title" className="text-lg font-bold text-fg">
            Aviso de cookies
          </h2>
          <p id="cookie-desc" className="mt-3 text-[14.5px] leading-relaxed text-muted">
            Usamos cookies propias y de terceros (Meta y Google) para que el sitio funcione y para medir su uso. Puedes
            aceptarlas o quedarte solo con las necesarias, y cambiar tu elección cuando quieras. Más información en nuestro{' '}
            <Link to="/privacidad" className="font-medium text-brand-700 underline underline-offset-2 dark:text-brand-300">
              Aviso de privacidad
            </Link>
            .
          </p>
          <div className={`mt-5 flex flex-col gap-2.5 ${modal ? '' : 'sm:flex-row sm:justify-end'}`}>
            <button
              ref={acceptRef}
              type="button"
              onClick={() => choose(true)}
              className="min-h-[48px] rounded-xl bg-brand-700 px-5 text-[15px] font-semibold text-white transition hover:bg-brand-800"
            >
              Aceptar
            </button>
            <button
              type="button"
              onClick={() => choose(false)}
              className="min-h-[48px] rounded-xl border border-line px-5 text-[15px] font-medium text-fg transition hover:bg-surface2"
            >
              Solo necesarias
            </button>
          </div>
        </>
      )}
    </dialog>
  );
}
