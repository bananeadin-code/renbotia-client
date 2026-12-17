import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { planApi } from '../../api/endpoints.js';
import { savePlanIntent } from '../../lib/planIntent.js';
import { MESSENGER_LIVE, INSTAGRAM_LIVE } from '../../content/channels.js';
import { Reveal } from '../ui/Reveal.jsx';

const channels = ['WhatsApp', MESSENGER_LIVE && 'Messenger', INSTAGRAM_LIVE && 'Instagram'].filter(Boolean);
const channelsText = `${channels.join(', ')} y tu sitio a la vez`;

// Copia del diseño. Los precios reales llegan de GET /plans (los mismos que la
// página de Precios); estos números solo se ven si la API no responde.
const CARDS = [
  { key: 'free', name: 'Free', price: 0, annual: null, cta: 'Empezar gratis', bullets: ['Alrededor de 10 conversaciones al mes', 'Sin tarjeta ni límite de días', 'Entrenamiento y simulador'] },
  { key: 'pro', name: 'Pro', price: 479, annual: 359, cta: 'Contratar Pro', popular: true, bullets: ['~200 conversaciones al mes', 'Tono personalizable', 'Chat del bot en tu sitio web', channelsText] },
  { key: 'elite', name: 'Elite', price: 999, annual: 749, cta: 'Contratar Elite', bullets: ['~1,000 conversaciones al mes', 'Todo lo de Pro', 'Agenda citas y toma reservaciones', 'Capta y organiza prospectos'] },
];

const fmt = (n) => `$${Number(n).toLocaleString('es-MX')}`;

/** Planes en la portada (sección oscura del diseño Figma). */
export function PricingPreview() {
  const [cycle, setCycle] = useState('mensual');
  const [live, setLive] = useState(null); // { plans, pricing } de la API

  useEffect(() => {
    planApi
      .list()
      .then((d) => setLive({ plans: d.plans || [], pricing: d.pricing || null }))
      .catch(() => setLive(null));
  }, []);

  const monthsFree = live?.pricing?.annual ? 12 - live.pricing.annual.monthsPaid : 3;
  const cards = CARDS.map((c) => {
    const p = live?.plans?.find((x) => x.key === c.key);
    return {
      ...c,
      price: p?.priceMXN ?? c.price,
      annual: p?.annual?.perMonthMXN ?? c.annual,
    };
  });

  return (
    <section
      id="precios"
      className="scroll-mt-24 border-y border-[#c7dfd4] py-20 dark:border-white/10 sm:py-[104px]"
      style={{
        backgroundImage:
          'radial-gradient(70% 60% at 14% 0%, rgba(16,52,45,1), rgba(16,52,45,0) 65%), linear-gradient(#071218, #071218)',
      }}
    >
      <div className="site-container">
        <Reveal>
          <p className="text-[11.5px] font-extrabold uppercase tracking-[0.105em] text-[#d1fae7]">Planes en MXN</p>
          <h2 className="mt-3.5 max-w-[640px] font-display text-4xl font-semibold leading-[1.08] tracking-[-0.052em] text-white sm:text-5xl lg:text-[61px]">
            Empieza gratis, crece cuando lo necesites
          </h2>
        </Reveal>

        <div
          role="radiogroup"
          aria-label="Forma de pago"
          className="mt-10 inline-flex gap-0.5 rounded-full border border-[#abcdbc] bg-white p-[3px]"
        >
          {[
            ['mensual', 'Mensual'],
            ['anual', `Anual · ${monthsFree} meses gratis`],
          ].map(([k, label]) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={cycle === k}
              onClick={() => setCycle(k)}
              className={`min-h-[42px] rounded-full px-[11px] py-[7px] text-[12.5px] font-bold text-[#0a6b4f] transition ${
                cycle === k ? 'bg-[#d1fae7]' : 'bg-white hover:bg-[#f0faf5]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-2 md:grid-cols-3">
          {cards.map((c) => {
            const showAnnual = cycle === 'anual' && c.annual;
            const price = showAnnual ? c.annual : c.price;
            const note =
              c.price === 0
                ? 'Sin tarjeta'
                : showAnnual
                  ? `Pagas el año por adelantado · Mensual: ${fmt(c.price)} MXN`
                  : `Equivalente anual de ${fmt(c.annual)} MXN/mes`;
            const to = c.key === 'free' ? '/registro' : `/registro?plan=${c.key}`;
            return (
              <Reveal
                key={c.key}
                as="article"
                className={`flex flex-col overflow-hidden rounded-[13px] p-7 ${
                  c.popular ? 'bg-[#d1fae7]' : 'bg-white'
                }`}
              >
                <div className={`flex min-h-[39px] items-center justify-between ${c.popular ? 'rounded-md bg-night px-2.5 py-2' : ''}`}>
                  <h3 className={`font-display text-[22px] font-bold tracking-[-0.045em] ${c.popular ? 'text-white' : 'text-night-700'}`}>
                    {c.name}
                  </h3>
                  {c.popular && (
                    <span className="rounded-full bg-[#d1fae7] px-2 py-1 text-[11px] font-extrabold text-[#0a6b4f]">Más popular</span>
                  )}
                </div>
                <p className="pb-1 pt-4 font-display text-[62px] font-extrabold leading-[1.05] tracking-[-0.085em] text-night-700">
                  {fmt(price)}
                  <span className="ml-1 font-sans text-xs font-semibold tracking-normal">/mes</span>
                </p>
                <p className={`text-[11.8px] ${c.popular ? 'text-[#325a4e]' : 'text-[#4c5d68]'}`}>{note}</p>
                <ul className="list-disc space-y-[5px] py-[15px] pl-4 text-[13.3px] leading-[1.62] text-night-700 marker:text-night-700">
                  {c.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
                <div className="mt-auto">
                  <Link
                    to={to}
                    onClick={() => c.key !== 'free' && savePlanIntent(c.key, cycle)}
                    className="flex min-h-[46px] w-full items-center justify-center gap-1 rounded-[7px] bg-[#0a6b4f] px-4 py-2.5 text-[13.4px] font-bold text-white transition hover:bg-[#0c7d5c]"
                  >
                    {c.cta} <span aria-hidden="true">↗</span>
                  </Link>
                </div>
              </Reveal>
            );
          })}
        </div>

        <p className="mt-[18px] text-center text-[12.5px] text-[#cce8dc]">
          Precios en MXN, IVA incluido. Mensual sin permanencia; plan anual con garantía de 30 días. Los equivalentes anuales se
          muestran redondeados.
        </p>
        <div className="mt-[18px] text-center">
          <Link
            to="/precios"
            className="inline-flex min-h-[46px] items-center gap-1 rounded-[7px] border border-[#b9d0c5] bg-white px-4 py-2.5 text-[13.4px] font-bold text-[#0a6b4f] transition hover:bg-[#f0faf5]"
          >
            Ver todos los planes <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
