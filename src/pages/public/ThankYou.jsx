import { useEffect, useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Logo } from '../../components/ui/Logo.jsx';
import { useSeo } from '../../lib/seo.js';
import { fireConversion, peekConversion } from '../../lib/conversions.js';
import { useAuthStore } from '../../store/authStore.js';
import video from '../../assets/gracias/fondo.mp4';
import poster from '../../assets/gracias/poster.jpg';

/**
 * Páginas de agradecimiento (documento de Marketing "Páginas de Agradecimiento").
 *
 *  - /gracias-prueba-gratis: justo después de crear la cuenta (Free).
 *  - /gracias-suscripcion: justo después de pagar un plan (Pro o Elite).
 *
 * Al cargar mandan su conversión al dataLayer (sign_up_free o
 * subscription_purchase), una sola vez, con el mismo event_id que el servidor
 * manda a Meta. No se indexan (noindex).
 *
 * Movimiento según la guía (módulo v2): video de fondo con zoom lento, halo y
 * palomita que se dibuja, tarjeta y filas que entran escalonadas. Con "reducir
 * movimiento" todo aparece quieto y el video no se reproduce.
 */

// WhatsApp de soporte de RenBotIA (solo dígitos, con lada: 52…). Mientras no
// exista, el botón de ayuda lleva al formulario de contacto o a Ayuda.
const SUPPORT_WA = String(import.meta.env.VITE_SUPPORT_WHATSAPP || '').replace(/\D/g, '');
const waLink = (text) => `https://wa.me/${SUPPORT_WA}?text=${encodeURIComponent(text)}`;

const PAGES = {
  free: {
    path: '/gracias-prueba-gratis',
    seoTitle: 'Tu cuenta gratis ya está lista | RenBotIA',
    eyebrow: 'Cuenta creada',
    title: '¡Bienvenido a RenBotIA! Tu cuenta gratis ya está lista',
    subtitle:
      'Estás a solo unos minutos de tener tu agente de IA atendiendo tu WhatsApp, Instagram, Messenger o chat web las 24 horas.',
    stepsLabel: 'Siguientes pasos',
    numbered: true,
    steps: [
      {
        title: 'Entrena a tu bot',
        text: 'Carga tus preguntas frecuentes, servicios, horarios y precios para que responda con tu información.',
      },
      {
        title: 'Pruébalo antes de conectarlo',
        text: 'Platica con tu bot en el simulador de WhatsApp y ajusta sus respuestas hasta que suene como tu negocio.',
      },
      {
        title: 'Conéctalo a tu número',
        text: 'Vincula tu WhatsApp Business con el proceso oficial de Meta y deja que atienda sin parar.',
      },
    ],
    cta: { label: 'Configurar mi bot ahora', to: '/onboarding' },
  },
  subscription: {
    path: '/gracias-suscripcion',
    seoTitle: 'Tu plan ya está activo | RenBotIA',
    eyebrow: 'Pago confirmado',
    title: '¡Gracias por tu suscripción! Tu plan ya está activo',
    subtitle:
      'Tu pago fue procesado de forma segura con Stripe. Ya tienes desbloqueadas todas las funciones de tu plan para automatizar tu atención y ventas 24/7.',
    stepsLabel: 'Qué sigue ahora',
    numbered: false,
    steps: [
      {
        title: 'Revisa tu correo',
        text: 'Te enviamos la confirmación y el resumen de tu suscripción (en plan mensual no tienes contratos ni permanencia, y en plan anual cuentas con garantía de 30 días).',
      },
      {
        title: 'Activa tus herramientas avanzadas',
        text: 'Ya puedes configurar el seguimiento automático de ventas (follow-ups), el agendado con tu disponibilidad real y la exportación de prospectos según tu plan.',
      },
      {
        title: 'Gestiona tu cuenta cuando quieras',
        text: 'Podrás consultar tu consumo de conversaciones, añadir créditos extra o actualizar tu plan desde el módulo Facturación en tu panel.',
      },
    ],
    cta: { label: 'Ir a mi panel de RenBotIA', to: '/dashboard' },
  },
};

const money = (n) => `$${Number(n).toLocaleString('es-MX')} MXN`;

function useReducedMotion() {
  const [reduce] = useState(() => {
    try {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      return false;
    }
  });
  return reduce;
}

/** Video de fondo: solo se reproduce con la pestaña visible y sin "reducir movimiento". */
function BackgroundVideo() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const v = ref.current;
    if (!v || reduce) return undefined;
    const sync = () => (document.hidden ? v.pause() : v.play().catch(() => {}));
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, [reduce]);
  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
      <video
        ref={ref}
        src={video}
        poster={poster}
        muted
        loop
        playsInline
        preload="auto"
        className="ty-video h-full w-full object-cover"
      />
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(90deg, rgba(7,18,24,0.94) 0%, rgba(7,18,24,0.78) 42%, rgba(7,18,24,0.25) 100%), linear-gradient(0deg, rgba(7,18,24,0.85) 0%, rgba(7,18,24,0) 55%)',
        }}
      />
    </div>
  );
}

export default function ThankYou({ kind = 'free' }) {
  const page = PAGES[kind] || PAGES.free;
  useSeo({ title: page.seoTitle, description: page.subtitle, path: page.path, noindex: true });

  const convKind = kind === 'subscription' ? 'subscription' : 'signup';
  // Solo para quien acaba de registrarse o pagar un plan EN ESTA PESTAÑA (también
  // si recarga). Quien llega por la URL sin haberlo hecho se redirige.
  const [eligible] = useState(() => Boolean(peekConversion(convKind)));
  const authLoading = useAuthStore((s) => s.loading);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  // Conversión: se manda una vez al cargar; sus datos (plan, monto) se muestran.
  const [conv, setConv] = useState(null);
  useEffect(() => {
    if (eligible) setConv(fireConversion(convKind));
  }, [eligible, convKind]);
  const info = conv?.info || null;

  if (!eligible) {
    if (authLoading) return <div className="min-h-screen bg-night" />;
    const to =
      kind === 'subscription'
        ? isAuthenticated
          ? '/dashboard/facturacion'
          : '/login'
        : isAuthenticated
          ? '/dashboard'
          : '/registro';
    return <Navigate to={to} replace />;
  }

  const help =
    kind === 'subscription'
      ? SUPPORT_WA
        ? { label: '¿Necesitas ayuda para arrancar? Hablar por WhatsApp', href: waLink('Hola, acabo de activar mi plan de RenBotIA y quiero ayuda para arrancar.') }
        : { label: '¿Necesitas ayuda para arrancar? Agenda tu sesión gratis', to: '/dashboard/ayuda' }
      : null;

  return (
    <div className="ty lp relative isolate flex min-h-screen flex-col overflow-hidden bg-night text-white">
      <BackgroundVideo />

      <header className="site-container flex items-center justify-between py-5">
        <Link to="/" aria-label="RenBotIA, ir al inicio">
          <Logo size={30} textClass="!text-white" />
        </Link>
      </header>

      <main className="site-container flex flex-1 items-center pb-12 pt-4 sm:pb-16">
        <section className="ty-card w-full max-w-[40rem] rounded-[28px] border border-white/10 bg-night/75 p-6 shadow-[0_30px_80px_rgba(0,0,0,0.35)] backdrop-blur-md sm:p-10">
          <span className="ty-icon grid size-14 place-items-center rounded-full bg-[#12a97f]">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" aria-hidden="true">
              <path
                className="ty-check"
                d="M5 12.5l4.5 4.5L19 7.5"
                stroke="#fff"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>

          <p className="mt-6 text-[11.5px] font-extrabold uppercase tracking-[0.105em] text-[#b4f3db]">{page.eyebrow}</p>
          <h1 className="mt-2 font-display text-[32px] font-semibold leading-[1.08] tracking-[-0.04em] text-white sm:text-[42px]">
            {page.title}
          </h1>
          <p className="mt-4 text-[16px] leading-[1.6] text-[#e1f5ee] sm:text-[17px]">{page.subtitle}</p>

          {kind === 'subscription' && info?.planName && (
            <p className="mt-4 inline-block rounded-md border border-[#bcebd7]/35 px-2.5 py-1.5 text-[12.5px] text-[#d1fae7]">
              {info.planName}
              {info.cycle === 'anual' ? ' · anual' : ' · mensual'}
              {info.value ? ` · ${money(info.value)}` : ''}
            </p>
          )}

          <h2 className="mt-8 text-[13px] font-bold uppercase tracking-[0.08em] text-[#9fdcc4]">{page.stepsLabel}</h2>
          <ol className="mt-3 space-y-2.5">
            {page.steps.map((s, i) => (
              <li
                key={s.title}
                className="ty-row flex gap-3.5 rounded-2xl border border-white/10 bg-white/[0.04] p-4"
                style={{ '--d': `${300 + i * 150}ms` }}
              >
                <span
                  aria-hidden="true"
                  className="grid size-8 shrink-0 place-items-center rounded-full bg-[#12a97f]/20 font-display text-[14px] font-bold text-[#7fe7c2]"
                >
                  {page.numbered ? i + 1 : '✓'}
                </span>
                <span>
                  <span className="block font-semibold text-white">{s.title}</span>
                  <span className="mt-0.5 block text-[14.5px] leading-[1.55] text-[#d7eee6]">{s.text}</span>
                </span>
              </li>
            ))}
          </ol>

          <div className="ty-row mt-8 flex flex-wrap gap-3" style={{ '--d': '750ms' }}>
            <Link
              to={page.cta.to}
              className="ty-cta inline-flex min-h-[50px] items-center justify-center rounded-[9px] bg-[#12a97f] px-5 py-3 text-[15px] font-extrabold text-night shadow-[0_10px_24px_rgba(18,169,127,0.25)] hover:bg-[#22b98a]"
            >
              {page.cta.label} →
            </Link>
            {help &&
              (help.href ? (
                <a
                  href={help.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ty-cta inline-flex min-h-[50px] items-center justify-center rounded-[9px] border border-[#d1fae7]/45 px-5 py-3 text-[14.5px] text-white hover:bg-white/10"
                >
                  {help.label}
                </a>
              ) : (
                <Link
                  to={help.to}
                  className="ty-cta inline-flex min-h-[50px] items-center justify-center rounded-[9px] border border-[#d1fae7]/45 px-5 py-3 text-[14.5px] text-white hover:bg-white/10"
                >
                  {help.label}
                </Link>
              ))}
          </div>

          {kind === 'free' && (
            <p className="ty-row mt-6 border-t border-white/10 pt-5 text-[14px] leading-[1.6] text-[#c9e6db]" style={{ '--d': '900ms' }}>
              ¿Estás en Durango o prefieres ayuda con la configuración?{' '}
              {SUPPORT_WA ? (
                <a
                  href={waLink('Hola, acabo de crear mi cuenta de RenBotIA y quiero ayuda con la configuración.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#7fe7c2] underline underline-offset-2"
                >
                  Escríbenos por WhatsApp
                </a>
              ) : (
                <Link to="/contacto" className="font-semibold text-[#7fe7c2] underline underline-offset-2">
                  Escríbenos
                </Link>
              )}{' '}
              y te apoyamos con el set-up en persona.
            </p>
          )}
        </section>
      </main>
    </div>
  );
}
