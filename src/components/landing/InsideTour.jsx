import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Reveal } from '../ui/Reveal.jsx';

const STEPS = [
  { n: '01', chips: ['Negocio', 'Plan', 'FAQs'], title: 'Configura tu bot', desc: 'Responde 3 pasos: negocio, plan y preguntas frecuentes.', tab: 'entrenamiento' },
  { n: '02', chips: ['Tono', 'Simulador', 'Prueba'], title: 'Entrénalo y pruébalo', desc: 'Ajusta tono e información y pruébalo en el simulador de WhatsApp.', tab: 'simulador' },
  { n: '03', chips: ['WhatsApp', 'Meta', 'En vivo'], title: 'Conéctalo y atiende sin parar', desc: 'Conecta tu WhatsApp con el proceso oficial de Meta y el bot responde con tu voz.', tab: 'leads' },
];

const TABS = [
  { key: 'entrenamiento', label: 'Entrenamiento', caption: 'Configura tu bot con la información de tu negocio.' },
  { key: 'simulador', label: 'Simulador', caption: 'Pruébalo como si fueras tu cliente antes de conectarlo.' },
  { key: 'consumo', label: 'Consumo', caption: 'Revisa cuántas conversaciones lleva tu plan este mes.' },
  { key: 'leads', label: 'Conversaciones y leads', caption: 'Todo queda guardado en tu panel y lo exportas cuando quieras.' },
];

const Ready = () => (
  <span className="inline-block rounded-md bg-[#e1f6eb] px-2 py-0.5 text-[12.5px] text-[#0a6b4f]">✓ Listo</span>
);
const Skeleton = () => <span className="block h-[7px] w-[90px] rounded-lg bg-[#e5eae6]" />;

function TrainingPanel() {
  const rows = [
    ['Nombre del negocio', 'Despacho de ejemplo'],
    ['Tono', 'Cercano'],
    ['Preguntas frecuentes', '¿Cuánto cuesta una consulta?'],
    ['Servicios, horarios y ubicación', 'Información lista para responder'],
  ];
  return (
    <div className="overflow-hidden rounded-[10px] border border-[#e4e9e6]">
      <div className="grid grid-cols-[1fr_1.5fr_0.7fr] gap-3 border-b border-[#e9eeeb] bg-[#f7f9f7] p-3 text-[12.5px] font-semibold text-[#334155]">
        <span>Información</span>
        <span>Detalle</span>
        <span>Estado</span>
      </div>
      {rows.map(([a, b]) => (
        <div key={a} className="grid min-h-[44px] grid-cols-[1fr_1.5fr_0.7fr] items-center gap-3 border-b border-[#e9eeeb] px-3 text-[12.5px] text-[#64748b]">
          <span className="truncate">{a}</span>
          <span className="truncate">{b}</span>
          <span>
            <Ready />
          </span>
        </div>
      ))}
      {[0, 1, 2].map((i) => (
        <div key={i} className="grid min-h-[44px] grid-cols-[1fr_1.5fr_0.7fr] items-center gap-3 border-b border-[#e9eeeb] px-3 text-[12.5px] text-[#64748b] last:border-0">
          <span className="truncate">Información del negocio</span>
          <Skeleton />
          <Skeleton />
        </div>
      ))}
    </div>
  );
}

function SimulatorPanel() {
  const msgs = [
    { mine: true, t: 'Hola, ¿cuánto cuesta una consulta?' },
    { mine: false, t: 'La consulta inicial cuesta $500 MXN y se descuenta si contratas el servicio. ¿Te ayudo a agendarla?' },
    { mine: true, t: 'Sí, ¿qué días tienen?' },
    { mine: false, t: 'Tengo espacio el martes a las 10:00 o el jueves a las 17:00. ¿Cuál prefieres?' },
  ];
  return (
    <div className="wa-chat-bg space-y-2 rounded-[10px] border border-[#e4e9e6] p-4">
      {msgs.map((m, i) => (
        <div key={i} className={`flex ${m.mine ? 'justify-end' : 'justify-start'}`}>
          <p
            className={`max-w-[75%] rounded-lg px-3 py-2 text-[13px] leading-snug text-[#111b21] shadow-sm ${
              m.mine ? 'bg-[#d9fdd3]' : 'bg-white'
            }`}
          >
            {m.t}
          </p>
        </div>
      ))}
    </div>
  );
}

function UsagePanel() {
  const bars = [38, 52, 44, 67, 58, 76, 71];
  return (
    <div className="grid gap-4 sm:grid-cols-[1fr_1.4fr]">
      <div className="rounded-[10px] border border-[#e4e9e6] p-4">
        <p className="text-xs text-[#64748b]">Conversaciones este mes</p>
        <p className="mt-1 font-display text-4xl font-bold tracking-tight text-[#0f172a]">142</p>
        <p className="text-xs text-[#64748b]">de ~200 en tu plan Pro</p>
        <div className="mt-3 h-[7px] overflow-hidden rounded-[5px] bg-[#e2f5eb]">
          <div className="h-full w-[71%] bg-[#22b98a]" />
        </div>
      </div>
      <div className="flex h-[170px] items-end gap-2 rounded-[10px] border border-[#e4e9e6] p-4">
        {bars.map((h, i) => (
          <div key={i} className="flex-1 rounded-t-md bg-[#22b98a]/80" style={{ height: `${h}%` }} />
        ))}
      </div>
    </div>
  );
}

function LeadsPanel() {
  const rows = [
    ['María G.', 'Consulta laboral', 'Hoy, 10:24'],
    ['Jorge R.', 'Agendar cita', 'Hoy, 09:02'],
    ['Lucía P.', 'Costos de divorcio', 'Ayer, 19:40'],
    ['Andrés M.', 'Asesoría fiscal', 'Ayer, 12:15'],
  ];
  return (
    <div className="overflow-hidden rounded-[10px] border border-[#e4e9e6]">
      <div className="grid grid-cols-[1fr_1.4fr_0.9fr] gap-3 border-b border-[#e9eeeb] bg-[#f7f9f7] p-3 text-[12.5px] font-semibold text-[#334155]">
        <span>Contacto (ejemplo)</span>
        <span>Interés</span>
        <span>Último mensaje</span>
      </div>
      {rows.map((r) => (
        <div key={r[0]} className="grid min-h-[44px] grid-cols-[1fr_1.4fr_0.9fr] items-center gap-3 border-b border-[#e9eeeb] px-3 text-[12.5px] text-[#64748b] last:border-0">
          {r.map((c) => (
            <span key={c} className="truncate">
              {c}
            </span>
          ))}
        </div>
      ))}
      <div className="flex justify-end bg-[#f7f9f7] p-3">
        <span className="rounded-lg bg-[#0a6b4f] px-3 py-2 text-xs font-semibold text-white">Exportar CSV ↓</span>
      </div>
    </div>
  );
}

const PANELS = { entrenamiento: TrainingPanel, simulador: SimulatorPanel, consumo: UsagePanel, leads: LeadsPanel };

/** "Así se ve RenBotIA por dentro" (diseño Figma): pasos + vista del panel. */
export function InsideTour() {
  const [tab, setTab] = useState('entrenamiento');
  const current = TABS.find((t) => t.key === tab);
  const Panel = PANELS[tab];

  return (
    <section id="recorrido" className="scroll-mt-24 bg-lp-page px-2 sm:px-4">
      <div
        className="rounded-[28px] py-20 lg:rounded-[44px] lg:py-32"
        style={{
          backgroundImage:
            'radial-gradient(60% 50% at 50% 0%, rgba(34,185,138,0.22), rgba(34,185,138,0) 60%), linear-gradient(#090d16, #090d16)',
        }}
      >
        <div className="site-container">
          <Reveal className="mx-auto max-w-[860px] text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#94e4c8]">Mira cómo funciona</p>
            <h2 className="mt-4 text-balance font-display text-4xl font-semibold leading-[1.08] tracking-[-0.04em] text-white sm:text-5xl lg:text-[60px]">
              Así se ve RenBotIA por dentro
            </h2>
          </Reveal>

          {/* Pasos */}
          <div className="mt-12 grid gap-[18px] md:grid-cols-3">
            {STEPS.map((s, i) => {
              const active = s.tab === tab;
              return (
                <Reveal key={s.n} delay={i * 90} className="h-full">
                  <article
                    className={`relative flex h-full min-h-[280px] flex-col gap-2.5 overflow-hidden rounded-3xl border border-white/10 p-7 transition duration-300 ${
                      active ? 'md:-translate-y-1 shadow-[0_0_0_1px_#2ac795,0_24px_60px_-20px_rgba(34,197,149,0.5)]' : ''
                    }`}
                    style={{ backgroundImage: 'linear-gradient(152deg, #193b33 6%, #101923 94%)' }}
                  >
                    <p className="pb-2.5 font-display text-[56px] leading-[1.1] tracking-[-0.08em] text-[#7ddab7]">{s.n} /</p>
                    <div className="flex flex-wrap gap-2">
                      {s.chips.map((c) => (
                        <span key={c} className="rounded-full border border-white/10 bg-white/[0.07] px-[11px] py-[7px] text-[11px] font-semibold leading-none text-[#d4eee5]">
                          {c}
                        </span>
                      ))}
                    </div>
                    <h3 className="font-display text-[21px] font-semibold tracking-[-0.025em] text-white">{s.title}</h3>
                    <p className="text-[15px] leading-6 text-[#c6d2d0]">{s.desc}</p>
                    <div className="flex flex-1 items-end pt-2">
                      <button
                        type="button"
                        onClick={() => setTab(s.tab)}
                        aria-controls="tour-panel"
                        aria-pressed={active}
                        className="inline-flex h-[43px] items-center gap-1.5 rounded-xl bg-[#d1fae7] px-4 text-[13px] font-bold text-[#0a6b4f] transition hover:bg-white"
                      >
                        Paso {i + 1} en el panel <span aria-hidden="true">↘</span>
                      </button>
                    </div>
                    <span aria-hidden="true" className="absolute inset-x-7 bottom-0 h-0.5 overflow-hidden rounded bg-white/[0.08]">
                      <span className={`block h-full bg-gradient-to-r from-[#22b98a] to-[#d1fae7] transition-all duration-500 ${active ? 'w-full' : 'w-0'}`} />
                    </span>
                  </article>
                </Reveal>
              );
            })}
          </div>

          {/* Vista del panel */}
          <Reveal className="mt-7 rounded-[24px] bg-[#edf4f0] p-4 sm:p-9 lg:rounded-[32px]">
            <div role="tablist" aria-label="Secciones del panel" className="flex flex-wrap justify-center gap-[7px]">
              {TABS.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.key}
                  aria-controls="tour-panel"
                  onClick={() => setTab(t.key)}
                  className={`rounded-[10px] border px-4 py-2.5 text-sm font-semibold transition ${
                    tab === t.key ? 'border-[#0f172a] bg-[#0f172a] text-white' : 'border-[#dce5e0] bg-white text-[#475569] hover:text-[#0f172a]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="relative mt-7 lg:px-12">
              <div
                id="tour-panel"
                role="tabpanel"
                className="grid min-h-[440px] overflow-hidden rounded-[18px] border border-[#dce5e0] bg-white shadow-[0_30px_70px_-30px_rgba(10,107,79,0.35)] md:grid-cols-[170px_1fr]"
              >
                <aside className="hidden border-r border-[#e2e8f0] bg-[#f8fafc] px-3.5 py-[22px] md:block">
                  <p className="pt-[26px] text-[13px] text-[#64748b]">Mi negocio</p>
                  <ul className="mt-2.5 space-y-0.5">
                    {TABS.map((t) => (
                      <li
                        key={t.key}
                        className={`rounded-lg px-2 py-[9px] text-[13px] ${
                          tab === t.key ? 'bg-[#d1fae7] font-semibold text-[#0a6b4f]' : 'text-[#0f172a]'
                        }`}
                      >
                        {t.label}
                      </li>
                    ))}
                  </ul>
                </aside>
                <div className="min-w-0 p-[22px]">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[13.3px] text-[#64748b]">Mi negocio / Panel</p>
                      <h3 className="font-display text-[22px] font-semibold tracking-[-0.025em] text-[#0f172a]">{current.label}</h3>
                    </div>
                    <span className="rounded-[20px] bg-[#d1fae7] px-[11px] py-[5px] text-xs font-semibold text-[#0a6b4f]">● Activo</span>
                  </div>
                  <div key={tab} className="mt-4 animate-fade-up">
                    <Panel />
                  </div>
                </div>
              </div>

              {/* Tarjetas flotantes (solo en Entrenamiento, como en el diseño) */}
              {tab === 'entrenamiento' && (
                <>
                  <div className="absolute -left-2 top-[218px] hidden w-[300px] rounded-2xl border border-[#e3e9e5] bg-white p-[18px] drop-shadow-[0_24px_25px_rgba(15,23,42,0.3)] lg:block xl:w-[338px]">
                    <p className="pt-1.5 font-display text-base font-semibold tracking-[-0.04em] text-[#0f172a]">Configura tu bot</p>
                    <p className="mt-3 text-xs text-[#64748b]">Nombre del negocio</p>
                    <p className="mt-1 rounded-lg border border-[#e1e6e3] p-[9px] text-[13px] font-medium text-[#0f172a]">Despacho de ejemplo</p>
                    <p className="mt-2.5 text-xs text-[#64748b]">Tono</p>
                    <p className="mt-1 rounded-lg border border-[#e1e6e3] p-[9px] text-[13px] font-medium text-[#0f172a]">Cercano</p>
                    <span className="mt-3 inline-block rounded-lg bg-[#0a6b4f] px-3 py-2 text-xs font-semibold text-white">Guardar información →</span>
                  </div>
                  <div className="absolute -right-2 top-[148px] hidden w-[300px] rounded-2xl border border-[#e3e9e5] bg-white p-[18px] drop-shadow-[0_24px_25px_rgba(15,23,42,0.3)] lg:block xl:w-[338px]">
                    <span className="inline-block rounded-lg bg-[#d1fae7] px-3 py-2 text-xs font-semibold text-[#0a6b4f]">✦ RenBotIA</span>
                    <p className="pt-3 font-display text-base font-semibold tracking-[-0.04em] text-[#0f172a]">Entrenamiento con tu información</p>
                    <p className="mt-3 text-[11px] text-[#64748b]">Preguntas frecuentes</p>
                    <p className="mt-1 text-[13px] text-[#0f172a]">¿Cuánto cuesta una consulta?</p>
                    <p className="mt-2.5 text-[11px] text-[#64748b]">Servicios, horarios y ubicación</p>
                    <p className="mt-1 text-[13px] text-[#0f172a]">Información lista para responder</p>
                    <div className="mt-2.5 h-[7px] overflow-hidden rounded-[5px] bg-[#e2f5eb]">
                      <div className="h-full w-full bg-[#22b98a]" />
                    </div>
                  </div>
                </>
              )}
            </div>

            <p className="pt-7 text-center text-base text-[#334155]">{current.caption}</p>
            <div className="mt-4 text-center">
              <Link to="/registro" className="text-sm font-semibold text-[#0a6b4f] underline underline-offset-2">
                Crear mi cuenta y verlo en mi panel ↗
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
