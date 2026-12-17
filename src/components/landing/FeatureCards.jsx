import { Reveal } from '../ui/Reveal.jsx';
import img1 from '../../assets/landing/feat-1.jpg';
import img2 from '../../assets/landing/feat-2.jpg';
import img3 from '../../assets/landing/feat-3.jpg';
import img4 from '../../assets/landing/feat-4.jpg';
import img5 from '../../assets/landing/feat-5.jpg';
import img6 from '../../assets/landing/feat-6.jpg';
import ic1 from '../../assets/landing/ic-feat-1.svg';
import ic2 from '../../assets/landing/ic-feat-2.svg';
import ic3 from '../../assets/landing/ic-feat-3.svg';
import ic4 from '../../assets/landing/ic-feat-4.svg';
import ic5 from '../../assets/landing/ic-feat-5.svg';
import ic6 from '../../assets/landing/ic-feat-6.svg';

const FEATURES = [
  { img: img1, icon: ic1, badge: 'Base de conocimiento', tag: 'FAQs + servicios', title: 'Entrenado con TU información', desc: 'Cárgale tus FAQs, servicios, horarios y precios. Responde como parte de tu equipo.' },
  { img: img2, icon: ic2, badge: 'Siempre activo', tag: '24/7', title: 'Disponible 24/7', desc: 'Atiende al instante, incluso fuera de horario, sin perder oportunidades.' },
  { img: img3, icon: ic3, badge: 'Personalidad', tag: 'Cercano / Formal', title: 'Tono a tu medida', desc: 'Formal para un despacho legal o cercano para una agencia. Tú defines la personalidad.' },
  { img: img4, icon: ic4, badge: 'Automatización', tag: 'Plan Elite', title: 'Agenda citas y capta prospectos', desc: 'Revisa tu disponibilidad real, agenda, toma reservaciones y deja los leads organizados.' },
  { img: img5, icon: ic5, badge: 'Bandeja y leads', tag: 'CSV / contactos', title: 'Conversaciones y leads exportables', desc: 'Guarda todo en tu panel y descárgalo cuando lo necesites.' },
  { img: img6, icon: ic6, badge: 'Métricas', tag: 'Consumo', title: 'Control de consumo', desc: 'Mide cuántas conversaciones atiende y administra tu plan desde un panel claro.' },
];

/** "Todo lo que tu bot necesita": 6 tarjetas con foto (diseño Figma). */
export function FeatureCards() {
  return (
    <section id="beneficios" className="scroll-mt-24 bg-lp-page">
      <div className="site-container py-20 sm:py-24">
        <Reveal className="mx-auto max-w-[850px] text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-lp-eyebrow">Todo en un lugar</p>
          <h2 className="mt-[18px] text-balance font-display text-4xl font-semibold leading-[1.09] tracking-[-0.045em] text-lp-ink sm:text-5xl lg:text-[60px]">
            Todo lo que tu bot necesita
          </h2>
          <p className="mt-5 text-lg leading-[1.6] text-lp-body">
            Configúralo una vez y deja que trabaje. Sin código, sin complicaciones.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:mt-[88px] lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <Reveal
              key={f.title}
              delay={(i % 3) * 80}
              as="article"
              className="flex min-h-[390px] flex-col overflow-hidden rounded-[26px] border border-lp-line bg-lp-soft p-4"
            >
              <div className="relative h-[195px] overflow-hidden rounded-[22px] bg-[#d1fae7] xl:h-[240px] 2xl:h-[280px]">
                <img src={f.img} alt="" loading="lazy" className="size-full object-cover" />
                <span className="absolute left-3.5 top-3.5 flex h-[34px] items-center rounded-full bg-white/85 px-3 text-xs font-bold text-[#0f172a] shadow-[0_3px_12px_rgba(0,0,0,0.13)] backdrop-blur-[8px]">
                  {f.badge}
                </span>
              </div>
              <div className="px-2 pb-2 pt-4">
                <span className="inline-block rounded-[20px] bg-lp-mint-2 px-2.5 py-[5px] text-xs font-semibold leading-3 text-lp-deep">
                  {f.tag}
                </span>
                <span className="mt-3 grid size-11 place-items-center rounded-xl bg-[#d1fae7]">
                  <img src={f.icon} alt="" width={24} height={24} />
                </span>
                <h3 className="mt-3 font-display text-[22px] font-bold leading-[1.2] tracking-[-0.045em] text-lp-ink">
                  {f.title}
                </h3>
                <p className="mt-2.5 text-sm leading-[1.6] text-lp-body">{f.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
