import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatedChatDemo } from '../whatsapp/AnimatedChatDemo.jsx';
import heroImg from '../../assets/landing/hero.jpg';
import heroVideo from '../../assets/gracias/fondo.mp4';
import icApi from '../../assets/landing/ic-hero-api.svg';
import icPrivacy from '../../assets/landing/ic-hero-privacy.svg';
import icDownload from '../../assets/landing/ic-hero-download.svg';
import icCheck from '../../assets/landing/ic-hero-check.svg';

// Video de portada (10 s en loop, sin audio, ~300 KB). La imagen del diseño es un
// cuadro de la misma escena y se usa como póster mientras carga. Mismo archivo
// que el fondo de las páginas de gracias (se descarga una sola vez).
const HERO_VIDEO_SRC = heroVideo;

const TRUST = [
  { icon: icApi, title: 'API oficial de WhatsApp', desc: 'Tu propio número de WhatsApp Business, con el proceso de Meta.', to: '/soluciones' },
  { icon: icPrivacy, title: 'Privacidad y tus derechos', desc: 'Consulta el aviso y escribe al equipo para solicitar la eliminación de tus datos.', to: '/privacidad' },
  { icon: icDownload, title: 'Tus datos son tuyos', desc: 'Exporta tus conversaciones y prospectos desde el panel.', to: '/eliminar-datos' },
  { icon: icCheck, title: 'Sin permanencia', desc: 'Cancela cuando quieras. Sin tarjeta para empezar.', to: '/precios' },
];

/** Hero de la portada (diseño Figma): foto/video de fondo con degradado oscuro. */
export function LandingHero() {
  const videoRef = useRef(null);
  // Con "reducir movimiento" el video arranca en pausa (se ve el póster).
  const [paused, setPaused] = useState(() => {
    try {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      return false;
    }
  });
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  // Solo se reproduce mientras se ve (en pantalla y con la pestaña activa) y si
  // la persona no lo pausó: ahorra batería y datos en celular.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return undefined;
    let onScreen = true;
    const sync = () => {
      if (!pausedRef.current && onScreen && !document.hidden) v.play().catch(() => {});
      else v.pause();
    };
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      sync();
    });
    io.observe(v);
    document.addEventListener('visibilitychange', sync);
    sync();
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, [paused]);

  // El efecto de arriba reproduce o pausa según este estado.
  function toggleVideo() {
    setPaused((p) => !p);
  }

  return (
    <section className="relative isolate overflow-hidden bg-night text-white">
      {/* Fondo: video (si hay) o la imagen del diseño */}
      {HERO_VIDEO_SRC ? (
        <video
          ref={videoRef}
          src={HERO_VIDEO_SRC}
          poster={heroImg}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
      ) : (
        <img
          src={heroImg}
          alt=""
          fetchpriority="high"
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{
          backgroundImage:
            'linear-gradient(90deg, rgba(7,18,24,0.97) 0%, rgba(7,18,24,0.8) 45%, rgba(7,18,24,0.22) 100%), linear-gradient(0deg, rgba(7,18,24,0.79) 0%, rgba(7,18,24,0) 48%)',
        }}
      />

      <div className="site-container pt-32 sm:pt-[150px] xl:pt-[185px]">
        <div className="grid items-center gap-10 xl:grid-cols-[1fr_auto]">
          <div className="min-w-0 animate-fade-up">
            <p className="flex items-center gap-[9px] text-[11.5px] font-extrabold uppercase tracking-[0.105em] text-[#b4f3db]">
              <span aria-hidden="true" className="size-2 rounded-[4px] bg-[#5ae1af] shadow-[0_0_0_5.7px_rgba(90,225,175,0.11)]" />
              Atención por WhatsApp con IA
            </p>
            <h1 className="mt-4 font-display text-[44px] font-medium leading-[1.04] tracking-[-0.052em] text-white sm:text-6xl xl:text-[64px] 2xl:text-[76px]">
              Un asistente con IA que contesta tu WhatsApp por ti,{' '}
              <span className="font-extrabold text-[#d1fae7]">las 24 horas.</span>
            </h1>
            <p className="mt-5 max-w-[651px] text-[17px] leading-[1.62] text-[#e1f5ee] sm:text-[18px]">
              Responde las dudas de tus clientes con la información de tu negocio y te avisa cuando alguien está listo
              para comprar. Con el plan Elite, además agenda citas. Tú lo configuras en minutos, sin código.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link
                to="/registro"
                className="shine-cta inline-flex min-h-[46px] items-center justify-center rounded-[7px] bg-[#12a97f] px-4 py-2.5 text-[13.5px] font-extrabold text-night transition hover:bg-[#22b98a]"
              >
                Empezar gratis ↗
              </Link>
              <a
                href="#pruebalo"
                className="inline-flex min-h-[46px] items-center justify-center rounded-[7px] border border-[#d1fae7]/55 bg-night/30 px-4 py-2.5 text-[13.5px] text-white transition hover:bg-white/10"
              >
                Probar simulador ↓
              </a>
            </div>
            <p className="mt-4 inline-block rounded-md border border-[#bcebd7]/35 px-2.5 py-1.5 text-[11.5px] text-[#d1fae7]">
              Plan gratis sin límite de días · Desde $479 MXN/mes · Sin tarjeta
            </p>
          </div>

          {/* La demo animada del chat (el "gif" de la portada anterior, hecho con
              código): a la derecha en pantallas grandes, debajo del texto en
              celular y tablet. */}
          <div className="mx-auto w-full max-w-[360px] animate-fade-up xl:mx-0 xl:w-[360px] xl:max-w-none 2xl:w-[400px] [&>div]:!w-full [&>div]:!max-w-full">
            <AnimatedChatDemo botName="Asistente Legal" />
          </div>
        </div>

        {/* Franja de confianza */}
        <ul className="mt-14 grid border-t border-[#d1fae7]/35 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4 xl:mt-[88px]">
          {TRUST.map((t, i) => (
            <li
              key={t.title}
              className={`border-[#d1fae7]/25 ${i < 3 ? 'lg:border-r' : ''} ${i % 2 === 0 ? 'sm:border-r lg:border-r' : ''}`}
            >
              <Link to={t.to} className="flex h-full gap-[9px] px-3 py-4 transition hover:bg-white/[0.04]">
                <img src={t.icon} alt="" width={22} height={22} className="mt-0.5 size-[22px] shrink-0 self-start" />
                <span>
                  <span className="block text-[13.6px] font-bold leading-[1.62] text-white">{t.title}</span>
                  <span className="block text-xs leading-[1.62] text-[#d7eee6]">{t.desc}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {HERO_VIDEO_SRC && (
        <button
          type="button"
          onClick={toggleVideo}
          aria-label={paused ? 'Reproducir video de portada' : 'Pausar video de portada'}
          className="absolute bottom-4 right-4 grid size-[37px] place-items-center rounded-full border border-[#ddfaed]/40 bg-[#081a20]/70 text-[#f5fffa] shadow-[0_8px_20px_rgba(7,17,26,0.13)] backdrop-blur-md"
        >
          {paused ? '▶' : 'Ⅱ'}
        </button>
      )}
    </section>
  );
}
