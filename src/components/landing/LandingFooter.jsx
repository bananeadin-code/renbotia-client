import { Link } from 'react-router-dom';
import { Logo } from '../ui/Logo.jsx';
import { reopenConsent } from '../../lib/consent.js';
import { GOOGLE_BUSINESS_URL } from '../../lib/seo.js';
import wave1 from '../../assets/landing/ft-wave-1.svg';
import wave2 from '../../assets/landing/ft-wave-2.svg';
import wave3 from '../../assets/landing/ft-wave-3.svg';
import dash from '../../assets/landing/ft-dash.svg';
import ring from '../../assets/landing/ft-circle.svg';
import disc from '../../assets/landing/ft-center.svg';
import bubble from '../../assets/landing/ft-msg.svg';

// Burbujas de mensaje en diagonal, con las mismas posiciones (en %) que el
// diseño: cada una avanza 23.13% en X y 11.09% en Y y "da la vuelta" al salir.
const BUBBLES = (() => {
  const out = [];
  let left = -45.88;
  let top = 58.18;
  for (let i = 0; i < 76; i++) {
    if (left > -6 && left < 100) out.push({ left, top, opacity: 0.22 + ((i * 7) % 4) * 0.09, delay: (i % 5) * 0.9 });
    left += 23.13;
    if (left > 146) left -= 191.76;
    top += 11.09;
    if (top > 99) top -= 40;
  }
  return out;
})();

const COLUMNS = [
  {
    title: 'Producto',
    links: [
      { to: '/soluciones', label: 'Soluciones' },
      { to: '/precios', label: 'Precios' },
      { to: '/registro', label: 'Crear cuenta' },
      { to: '/blog', label: 'Blog' },
    ],
  },
  {
    title: 'Contacto',
    links: [
      { href: 'mailto:servicios@renbotia.com', label: 'servicios@renbotia.com' },
      { to: '/contacto', label: 'Escríbenos' },
      { to: '/status', label: 'Estado del servicio' },
      ...(GOOGLE_BUSINESS_URL ? [{ href: GOOGLE_BUSINESS_URL, label: 'Encuéntranos en Google', external: true }] : []),
    ],
  },
  {
    title: 'Legal',
    links: [
      { to: '/privacidad', label: 'Privacidad' },
      { to: '/terminos', label: 'Términos' },
      { to: '/eliminar-datos', label: 'Eliminar datos' },
      { action: 'cookies', label: 'Preferencias de cookies' },
    ],
  },
];

function FooterLink({ link }) {
  const cls = 'text-sm text-lp-body transition hover:text-lp-ink';
  if (link.action === 'cookies') {
    return (
      <button type="button" onClick={reopenConsent} className={`${cls} text-left`}>
        {link.label}
      </button>
    );
  }
  if (link.href) {
    return (
      <a href={link.href} className={cls} {...(link.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {link.label}
      </a>
    );
  }
  return (
    <Link to={link.to} className={cls}>
      {link.label}
    </Link>
  );
}

/** CTA final + footer con la ilustración de olas del diseño Figma. */
export function LandingFooter({ showCta = true }) {
  return (
    <footer className="relative isolate overflow-hidden bg-[#07111a]">
      {/* Ilustración (detrás del CTA y del footer) */}
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 bottom-0 -z-10 overflow-hidden ${showCta ? 'top-[clamp(120px,15.6vw,240px)]' : '-top-[8%]'}`}
      >
        <img src={wave1} alt="" className="absolute left-[-45.88%] top-[6.74%] h-[93.26%] w-[191.76%] max-w-none" />
        <img src={wave2} alt="" className="absolute left-[-45.88%] top-[22.68%] h-[77.32%] w-[191.76%] max-w-none" />
        <img src={dash} alt="" className="absolute left-[-19.25%] top-[25.3%] h-[23.33%] w-[137.17%] max-w-none" />
        <img src={wave3} alt="" className="absolute left-[-45.88%] top-[40.3%] h-[59.7%] w-[191.76%] max-w-none" />
        <img src={ring} alt="" className="absolute left-1/2 top-[18.73%] aspect-square w-[20.5%] max-w-[315px] -translate-x-1/2" />
        <img src={disc} alt="" className="absolute left-1/2 top-[21.64%] aspect-square w-[16.24%] max-w-[250px] -translate-x-1/2" />
        {BUBBLES.map((b, i) => (
          <img
            key={i}
            src={bubble}
            alt=""
            className="lp-drift absolute h-[6%] w-[5.59%]"
            style={{ left: `${b.left}%`, top: `${b.top}%`, opacity: b.opacity, animationDelay: `${b.delay}s` }}
          />
        ))}
      </div>

      {/* CTA final (solo en la portada) */}
      {showCta && (
      <section
        className="relative px-4 pb-24 pt-24 text-center sm:px-6 sm:pb-[210px]"
        style={{
          backgroundImage:
            'radial-gradient(60% 55% at 50% 0%, rgba(18,169,127,0.35), rgba(18,169,127,0) 55%), linear-gradient(180deg, #07111a 0%, #07111a 38%, rgba(7,17,26,0) 100%)',
        }}
      >
        <h2 className="mx-auto max-w-[850px] text-balance font-display text-4xl font-semibold leading-[1.09] tracking-[-0.045em] text-white sm:text-5xl lg:text-[60px]">
          Deja de responder las mismas preguntas
        </h2>
        <p className="mx-auto mt-5 max-w-[650px] text-lg leading-[1.6] text-[#d1e4dd]">
          Crea tu cuenta, entrena tu bot en minutos, pruébalo en el simulador y conéctalo a tu WhatsApp.
        </p>
        <div className="mt-[26px] flex flex-col items-center justify-center gap-2.5 sm:flex-row">
          <Link
            to="/registro"
            className="shine-cta inline-flex min-h-[52px] items-center gap-3 rounded-[11px] bg-[#0a6b4f] px-[21px] py-3.5 text-[15px] font-semibold text-white transition hover:bg-[#0c7d5c]"
          >
            Crear mi bot ahora <span aria-hidden="true">↗</span>
          </Link>
          <Link
            to="/precios"
            className="inline-flex min-h-[52px] items-center rounded-[11px] bg-white px-[21px] py-3.5 text-[15px] font-semibold text-[#0f172a] transition hover:bg-[#f0faf5]"
          >
            Contratar un plan
          </Link>
          <Link
            to="/contacto"
            className="inline-flex min-h-[52px] items-center rounded-[11px] bg-white px-[21px] py-3.5 text-[15px] font-semibold text-[#0f172a] transition hover:bg-[#f0faf5]"
          >
            Contactar al equipo
          </Link>
        </div>
        <p className="mt-[18px] text-[13px] text-[#b9c6c9]">Plan gratis sin límite de días · Sin tarjeta · Sin permanencia</p>
      </section>
      )}

      {/* Espacio para que se vean las olas antes de la tarjeta del footer */}
      <div aria-hidden="true" className={showCta ? 'h-[clamp(140px,21vw,325px)]' : 'h-[clamp(160px,24vw,380px)]'} />

      {/* Tarjeta del footer */}
      <div className="relative mx-[clamp(1rem,5vw,6.25rem)] rounded-t-[28px] 2xl:mx-auto 2xl:max-w-[calc(120rem-12.5rem)] bg-[#f5f8f4] px-6 drop-shadow-[0_-8px_20px_rgba(6,17,26,0.13)] dark:bg-lp-card sm:rounded-t-[36px] sm:px-[42px]">
        <div className="grid gap-8 pb-6 pt-[42px] sm:grid-cols-2 lg:grid-cols-[1.7fr_1fr_1fr_1fr] lg:gap-7">
          <div>
            <Logo size={30} textClass="!text-lp-ink" />
            <p className="mt-[18px] max-w-[360px] text-base leading-[1.6] text-lp-faint">
              Asistentes de WhatsApp con IA para profesionistas y negocios de México. Durango, México.
            </p>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title} className="flex flex-col gap-3">
              <h3 className="text-base font-bold text-lp-ink">{col.title}</h3>
              <ul className="space-y-3">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <FooterLink link={l} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="flex flex-col items-center justify-between gap-2 border-t border-lp-line py-5 text-[13.3px] text-lp-faint sm:flex-row">
          <span>© {new Date().getFullYear()} RenBotIA</span>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="transition hover:text-lp-ink"
          >
            Volver arriba ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
