import { Link } from 'react-router-dom';
import { Icon } from '../ui/Icon.jsx';
import { MESSENGER_LIVE, INSTAGRAM_LIVE } from '../../content/channels.js';

/**
 * Portada: canales donde atiende el bot (estilo "Crea con nosotros"). Los que
 * aún no están disponibles se muestran atenuados con "Próximamente" y sin enlace.
 */
const CHANNELS = [
  {
    key: 'whatsapp',
    name: 'WhatsApp',
    icon: 'whatsapp',
    color: 'text-[#25D366]',
    desc: 'Responde en tu número de WhatsApp Business.',
    available: true,
  },
  {
    key: 'web',
    name: 'Chat de tu sitio web',
    icon: 'globe',
    color: 'text-lp-deep',
    desc: 'Un chat en tu página con una línea de código.',
    available: true,
  },
  {
    key: 'messenger',
    name: 'Facebook Messenger',
    icon: 'messenger',
    color: 'text-[#0866FF]',
    desc: 'Mensajes de tu página de Facebook.',
    available: MESSENGER_LIVE,
  },
  {
    key: 'instagram',
    name: 'Instagram',
    icon: 'instagram',
    color: 'text-[#E1306C]',
    desc: 'Mensajes directos de tu cuenta de Instagram.',
    available: INSTAGRAM_LIVE,
  },
];

function ChannelCard({ c }) {
  const body = (
    <>
      <span className={`grid size-14 shrink-0 place-items-center rounded-2xl bg-lp-card ${c.color} shadow-[0_3px_12px_rgba(0,0,0,0.08)] sm:size-16`}>
        <Icon name={c.icon} size={30} />
      </span>
      <span className="min-w-0 flex-1 text-left">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-display text-lg font-bold tracking-[-0.03em] text-lp-ink sm:text-[22px]">{c.name}</span>
          {c.available ? (
            <span className="rounded-[20px] bg-lp-mint-2 px-2.5 py-[3px] text-[11px] font-semibold text-lp-deep">Disponible</span>
          ) : (
            <span className="rounded-[20px] bg-lp-card px-2.5 py-[3px] text-[11px] font-semibold text-lp-faint ring-1 ring-lp-line">
              Próximamente
            </span>
          )}
        </span>
        <span className="mt-1.5 block text-sm leading-[1.6] text-lp-body">{c.desc}</span>
      </span>
      {c.available && (
        <span aria-hidden="true" className="shrink-0 text-lg font-semibold text-lp-deep transition-transform duration-200 group-hover:translate-x-1">
          ↗
        </span>
      )}
    </>
  );
  const base = 'flex items-center gap-5 rounded-[26px] border border-lp-line bg-lp-soft px-5 py-7 sm:px-7 sm:py-8';
  return c.available ? (
    <Link
      to="/registro"
      className={`group ${base} transition duration-200 hover:-translate-y-0.5 hover:border-[#22b98a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#12a97f]`}
    >
      {body}
    </Link>
  ) : (
    <div className={`${base} opacity-70`} aria-disabled="true">
      {body}
    </div>
  );
}

/** Canales donde atiende el bot (adaptado al diseño de la portada nueva). */
export function ChannelsShowcase() {
  return (
    <section id="canales" className="scroll-mt-24 bg-lp-page">
      <div className="site-container py-20 sm:py-24">
        <div className="mx-auto max-w-[850px] text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-lp-eyebrow">Un bot, todos tus canales</p>
          <h2 className="mt-[18px] text-balance font-display text-4xl font-semibold leading-[1.09] tracking-[-0.045em] text-lp-ink sm:text-5xl lg:text-[60px]">
            Atiende donde ya te escriben
          </h2>
          <p className="mx-auto mt-5 max-w-[680px] text-lg leading-[1.6] text-lp-body">
            Un solo bot, entrenado una vez, responde en todos tus canales con la misma información.
            {!MESSENGER_LIVE && !INSTAGRAM_LIVE && ' Messenger e Instagram llegan muy pronto.'}
            {MESSENGER_LIVE && !INSTAGRAM_LIVE && ' Instagram llega muy pronto.'}
          </p>
        </div>
        <div className="mt-11 grid gap-5 sm:grid-cols-2">
          {CHANNELS.map((c) => (
            <ChannelCard key={c.key} c={c} />
          ))}
        </div>
      </div>
    </section>
  );
}
