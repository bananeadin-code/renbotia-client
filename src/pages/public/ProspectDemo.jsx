import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { demoApi } from '../../api/endpoints.js';
import { DemoChat } from '../../components/whatsapp/DemoChat.jsx';
import { Logo } from '../../components/ui/Logo.jsx';
import { Spinner } from '../../components/ui/index.jsx';
import { useSeo } from '../../lib/seo.js';
import { DEMO_PROFILE_KEY } from '../../lib/demoProfile.js';

/**
 * Demo personalizada para un prospecto: el equipo de RenBotIA la arma con la
 * información pública del negocio y le manda este enlace. El dueño chatea con
 * "su" asistente como lo haría un cliente. ?preview=1 (desde el panel) no cuenta
 * como visita. No se indexa.
 */
export default function ProspectDemo() {
  const { slug } = useParams();
  const [params] = useSearchParams();
  const preview = params.get('preview') === '1';
  const navigate = useNavigate();
  const [demo, setDemo] = useState(null);
  const [error, setError] = useState('');

  useSeo({
    title: demo ? `Asistente de WhatsApp para ${demo.name} · RenBotIA` : 'Demostración · RenBotIA',
    description: 'Demostración personalizada de un asistente de WhatsApp con IA.',
    path: `/demo/${slug}`,
    noindex: true,
  });

  useEffect(() => {
    let alive = true;
    demoApi
      .prospect(slug, preview)
      .then((d) => alive && setDemo(d.demo))
      .catch((e) => alive && setError(e.response?.data?.message || 'No pudimos abrir esta demostración.'));
    return () => {
      alive = false;
    };
  }, [slug, preview]);

  // Al activarlo, el registro inicial ya viene con los datos de su negocio.
  function activate() {
    demoApi.prospectCta(slug, preview).catch(() => {});
    // La vista previa del equipo no prellena el registro de quien la está probando.
    if (preview) return;
    try {
      localStorage.setItem(DEMO_PROFILE_KEY, JSON.stringify({ ...demo, savedAt: Date.now() }));
    } catch {
      /* sin almacenamiento: el registro empieza vacío */
    }
  }

  if (error) {
    return (
      <Shell>
        <div className="mx-auto max-w-md rounded-2xl border border-line bg-surface p-8 text-center shadow-pop">
          <h1 className="text-xl font-bold text-fg">{error}</h1>
          <p className="mt-2 text-sm text-muted">Puedes probar RenBotIA con la información de tu negocio desde nuestro sitio.</p>
          <Link to="/" className="mt-5 inline-flex min-h-[44px] items-center rounded-xl bg-brand-700 px-5 font-semibold text-white hover:bg-brand-800">
            Ir a RenBotIA
          </Link>
        </div>
      </Shell>
    );
  }
  if (!demo) {
    return (
      <Shell>
        <div className="flex justify-center py-24">
          <Spinner className="text-brand-600" />
        </div>
      </Shell>
    );
  }

  const starters = (demo.faqs || []).map((f) => f.question).filter(Boolean).slice(0, 3);
  return (
    <Shell>
      <div className="mx-auto grid max-w-5xl items-start gap-8 lg:grid-cols-[1fr_minmax(0,26rem)] lg:gap-12">
        <div className="lg:pt-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-700 dark:text-brand-300">Demostración para {demo.name}</p>
          <h1 className="mt-2 text-[1.75rem] font-bold leading-tight text-fg sm:text-4xl">
            Así contestaría tu WhatsApp un asistente con la información de tu negocio
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-muted sm:text-base">
            Lo preparamos con lo que {demo.name} tiene publicado. Pregúntale lo que te preguntan tus clientes: responde al
            instante, a cualquier hora, y cuando alguien quiere comprar o agendar, te avisa.
          </p>
          <ul className="mt-5 hidden space-y-2 text-[15px] text-fg lg:block">
            <li>• Contesta precios, horarios y servicios en segundos.</li>
            <li>• Te pasa los clientes listos para comprar.</li>
            <li>• Tú lo ajustas en minutos, sin código.</li>
          </ul>
          <div className="mt-6 hidden lg:block">
            <CtaButton onClick={activate} navigate={navigate} />
          </div>
        </div>

        <div>
          <DemoChat
            botName={demo.botName}
            welcome={`¡Hola! Soy el asistente de ${demo.name}. ¿En qué te puedo ayudar?`}
            starters={starters.length ? starters : ['¿Cuál es su horario?', '¿Qué servicios tienen?', '¿Dónde están?']}
            sendFn={(msg, history) => demoApi.prospectSend(slug, msg, history, preview)}
            cta={{ text: '¿Te gustaría tenerlo en tu WhatsApp?', to: '/registro', label: 'Activarlo gratis' }}
            onCta={activate}
            heightClass="h-[min(440px,calc(100dvh-17rem))]"
            inputLabel={`Mensaje para el asistente de ${demo.name}`}
          />
          <p className="mt-3 text-center text-xs text-subtle">
            Es una demostración: la información puede no estar completa. En tu cuenta la ajustas tú.
          </p>
          <div className="mt-5 lg:hidden">
            <CtaButton onClick={activate} navigate={navigate} />
          </div>
        </div>
      </div>
    </Shell>
  );
}

function CtaButton({ onClick, navigate }) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
      <button
        type="button"
        onClick={() => {
          onClick();
          navigate('/registro');
        }}
        className="min-h-[48px] rounded-xl bg-brand-700 px-6 text-[15px] font-semibold text-white transition hover:bg-brand-800"
      >
        Activarlo gratis para mi negocio
      </button>
      <span className="text-center text-sm text-muted sm:text-left">Plan gratis, sin tarjeta.</span>
    </div>
  );
}

function Shell({ children }) {
  return (
    <div className="min-h-dvh bg-canvas">
      <header className="site-container flex items-center justify-between py-4">
        <Link to="/" aria-label="RenBotIA, inicio">
          <Logo />
        </Link>
      </header>
      <main className="site-container pb-12 pt-2 sm:pt-6">{children}</main>
    </div>
  );
}
