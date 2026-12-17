import { useState } from 'react';

/**
 * Sección de preguntas frecuentes con acordeón (inspirado en la sección FAQs de
 * 21st.dev). Aporta contenido para SEO y resuelve objeciones de compra.
 */
export const FAQS = [
  {
    q: '¿Necesito saber programar para configurar el bot?',
    a: 'No. Configuras tu bot en un asistente de 3 pasos: datos del negocio, plan y preguntas frecuentes. Todo desde el panel, sin código.',
  },
  {
    q: '¿El bot responde con la información de mi negocio?',
    a: 'Sí. Entrenas al bot con tus FAQs, servicios, horarios y precios, y define su tono. Responde usando esa información como fuente de verdad.',
  },
  {
    q: '¿Se conecta a WhatsApp real?',
    a: 'Sí. Conectas tu propio número de WhatsApp Business en minutos desde el panel, con el proceso oficial de Meta y una guía paso a paso. Antes de conectarlo, puedes probar y ajustar todo en el simulador.',
  },
  {
    q: '¿Qué pasa si se me acaban las conversaciones de mi plan?',
    a: 'Tu plan se renueva cada mes. Si necesitas más antes de la renovación, te avisamos en el panel y puedes comprar paquetes de créditos que se suman a tu balance, sin cambiar de plan.',
  },
  {
    q: '¿Puedo cambiar el tono o las respuestas después?',
    a: 'Cuando quieras. Desde el panel de entrenamiento editas FAQs, tono e información, guardas y lo pruebas al instante en el simulador.',
  },
  {
    q: '¿Hay un plan gratis?',
    a: 'Sí. El plan Free te alcanza para alrededor de 10 conversaciones al mes, sin tarjeta ni límite de días. Cuando lo necesites, subes a Pro o Elite, o compras paquetes de créditos extra.',
  },
  {
    q: '¿En cuánto tiempo queda listo mi bot?',
    a: 'En minutos. Cargas tus preguntas frecuentes y los datos de tu negocio, eliges el tono y lo pruebas en el simulador. No necesitas conocimientos técnicos ni instalar nada.',
  },
  {
    q: '¿El bot atiende las 24 horas, incluso fuera de mi horario?',
    a: 'Sí. Responde al instante a cualquier hora, de día o de madrugada, en fines de semana y días festivos, con la información de tu negocio y sin que tengas que estar pendiente del teléfono.',
  },
  {
    q: '¿Puede agendar citas o registrar pedidos?',
    a: 'Sí, con el plan Elite. El módulo de gestión permite que el bot revise tu disponibilidad real, agende citas, tome reservaciones o registre prospectos, y te los deje organizados.',
  },
  {
    q: '¿Están seguros los datos de mi negocio y de mis clientes?',
    a: 'Sí. Cada cuenta está aislada y tu información solo se usa para que tu bot responda. Puedes consultar nuestro Aviso de Privacidad, alineado con la ley mexicana (LFPDPPP), y exportar tus conversaciones y leads cuando quieras.',
  },
  {
    q: '¿En qué se diferencia del asistente gratis de WhatsApp/Meta?',
    a: 'El asistente gratis de Meta responde de forma básica, pero no agenda citas, no toma pedidos ni capta prospectos, y no se entrena a fondo con tu negocio. RenBotIA sí: lo entrenas con tus preguntas, tu tono y tu información; agenda citas y capta trabajo (plan Elite); guarda y exporta tus conversaciones y leads; y lo pruebas en un simulador antes de conectarlo. Es tu bot, con tu voz — no uno genérico.',
  },
];

function FaqItem({ item, open, onToggle, id }) {
  return (
    <div className="border-b border-lp-line">
      <button
        onClick={onToggle}
        className="flex w-full items-start justify-between gap-4 py-[19px] text-left"
        aria-expanded={open}
        aria-controls={id}
      >
        <span className="text-base font-semibold leading-6 text-lp-ink">{item.q}</span>
        <span
          aria-hidden="true"
          className={`-mt-1 shrink-0 text-[22px] font-semibold leading-[33px] text-lp-deep transition-transform duration-200 ${
            open ? 'rotate-45' : ''
          }`}
        >
          +
        </span>
      </button>
      <div id={id} className={`grid transition-all duration-200 ease-out ${open ? 'grid-rows-[1fr] pb-5' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden">
          <p className="text-base leading-[1.6] text-lp-body">{item.a}</p>
        </div>
      </div>
    </div>
  );
}

/** Preguntas frecuentes (diseño Figma "Antes de empezar"): título a la izquierda. */
export function Faq() {
  const [open, setOpen] = useState(-1);
  return (
    <section id="faq" className="scroll-mt-24 bg-lp-page">
      <div className="site-container grid gap-10 py-20 sm:py-24 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-[60px]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-lp-eyebrow">Preguntas frecuentes</p>
          <h2 className="mt-[18px] font-display text-4xl font-semibold leading-[1.09] tracking-[-0.045em] text-lp-ink sm:text-5xl lg:text-[60px]">
            Antes de empezar
          </h2>
        </div>
        <div>
          {FAQS.map((item, i) => (
            <FaqItem key={i} id={`faq-${i}`} item={item} open={open === i} onToggle={() => setOpen(open === i ? -1 : i)} />
          ))}
        </div>
      </div>
    </section>
  );
}
