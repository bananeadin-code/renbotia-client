import { Link } from 'react-router-dom';
import { Reveal } from '../ui/Reveal.jsx';
import illLegal from '../../assets/landing/sol-legal.svg';
import illContadores from '../../assets/landing/sol-contadores.svg';
import illAgencias from '../../assets/landing/sol-agencias.svg';

function SeeMore({ to, light = false }) {
  return (
    <Link
      to={to}
      className={`inline-flex items-center gap-1 text-[13px] font-semibold underline underline-offset-2 ${
        light ? 'text-white' : 'text-lp-deep'
      }`}
    >
      Ver solución <span aria-hidden="true">↗</span>
    </Link>
  );
}

const Eyebrow = ({ children, light = false }) => (
  <p className={`text-[10px] font-semibold uppercase tracking-[0.16em] ${light ? 'text-[#e1f6eb]' : 'text-lp-eyebrow'}`}>{children}</p>
);

/** "Pensado para servicios profesionales": bento de 4 sectores (diseño Figma). */
export function SolutionsBento() {
  return (
    <section id="soluciones" className="scroll-mt-24 bg-lp-page">
      <div className="site-container py-20 sm:py-24">
        <Reveal className="mx-auto max-w-[850px] text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-lp-eyebrow">Encuentra tu negocio</p>
          <h2 className="mt-[18px] text-balance font-display text-4xl font-semibold leading-[1.09] tracking-[-0.045em] text-lp-ink sm:text-5xl lg:text-[60px]">
            Pensado para servicios profesionales
          </h2>
        </Reveal>

        <Reveal className="mt-11 grid gap-3.5 md:grid-cols-2 lg:grid-cols-3 lg:grid-rows-[215px_245px]">
          {/* Despachos legales (alto, 2 filas) */}
          <article className="flex flex-col overflow-hidden rounded-[23px] bg-[#f0f6f3] dark:bg-lp-soft lg:row-span-2">
            <div className="h-[256px] shrink-0 overflow-hidden bg-[#0a6b4f]">
              <img src={illLegal} alt="" className="size-full object-cover" />
            </div>
            <div className="px-5 pb-1 pt-[18px]">
              <Eyebrow>01 / Soluciones</Eyebrow>
              <h3 className="mt-2 font-display text-xl font-bold tracking-[-0.045em] text-lp-ink">Despachos legales</h3>
              <p className="mt-2 text-[13px] leading-[1.45] text-lp-body">
                Las mismas preguntas todos los días: costo de la consulta, áreas, cómo agendar.
              </p>
            </div>
            <div className="mt-auto px-5 pb-[18px] pt-4">
              <SeeMore to="/soluciones/despachos-legales" />
            </div>
          </article>

          {/* Contadores (ancho, 2 columnas) */}
          <article className="grid overflow-hidden rounded-[23px] bg-[#f2f4ed] dark:bg-lp-soft sm:grid-cols-[1fr_auto] lg:col-span-2">
            <div className="flex flex-col px-5 pb-[18px] pt-[18px]">
              <Eyebrow>02 / Soluciones</Eyebrow>
              <h3 className="mt-2 font-display text-xl font-bold tracking-[-0.045em] text-lp-ink">Contadores</h3>
              <p className="mt-2 max-w-[440px] text-[13px] leading-[1.45] text-lp-body">
                Las mismas preguntas todos los días: fechas de declaración, qué documentos llevar y cuánto cuesta tu servicio.
              </p>
              <div className="mt-auto pt-4">
                <SeeMore to="/soluciones/despachos-contables" />
              </div>
            </div>
            <div className="p-[18px] pt-0 sm:pl-0 sm:pt-[18px]">
              <div className="h-[179px] overflow-hidden rounded-[15px] bg-[#d1fae7] sm:w-[351px]">
                <img src={illContadores} alt="" className="size-full object-contain" />
              </div>
            </div>
          </article>

          {/* Consultoras (oscuro) */}
          <article
            className="relative flex min-h-[245px] flex-col justify-end overflow-hidden rounded-[23px] bg-[#0a6b4f]"
            style={{ backgroundImage: 'linear-gradient(180deg, rgba(9,13,22,0) 0%, rgba(9,13,22,0.91) 70%), linear-gradient(135deg, #0a6b4f, #12a97f)' }}
          >
            <span className="absolute left-[18px] top-[15px] rounded-md bg-[#0a6b4f] px-2 py-[5px] text-[11px] text-white ring-1 ring-white/15">
              RenBotIA · Consultoras
            </span>
            <div className="px-5 pb-1 pt-[18px]">
              <Eyebrow light>03 / Soluciones</Eyebrow>
              <h3 className="mt-2 font-display text-xl font-bold tracking-[-0.045em] text-white">Consultoras</h3>
              <p className="mt-2 text-[13px] leading-[1.45] text-[#e1f6eb]">
                Prospectos que preguntan qué servicios ofreces y cuánto cuestan, y se van si tardas en responder.
              </p>
            </div>
            <div className="px-5 pb-[18px] pt-3">
              <SeeMore to="/soluciones/consultoras" light />
            </div>
          </article>

          {/* Agencias de marketing */}
          <article className="flex flex-col overflow-hidden rounded-[23px] bg-[#e5f5ec] dark:bg-lp-mint">
            <div className="h-[108px] shrink-0 overflow-hidden bg-[#ccebdc]">
              <img src={illAgencias} alt="" className="size-full object-cover" />
            </div>
            <div className="px-5 pb-1 pt-2.5">
              <h3 className="font-display text-[17px] font-bold tracking-[-0.045em] text-lp-ink">Agencias de marketing</h3>
              <p className="mt-2 text-xs leading-[1.45] text-lp-body">
                Leads que llegan por redes y se enfrían si nadie les contesta al momento.
              </p>
            </div>
            <div className="mt-auto px-5 pb-[18px] pt-3">
              <SeeMore to="/soluciones/agencias-marketing" />
            </div>
          </article>
        </Reveal>

        <div className="mt-8 text-center">
          <Link to="/soluciones" className="text-sm font-semibold text-lp-deep underline underline-offset-2">
            Ver todas las soluciones por industria ↗
          </Link>
        </div>
      </div>
    </section>
  );
}
