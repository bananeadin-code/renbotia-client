import { useEffect, useState, useRef } from 'react';
import { useRevealOnChange } from '../../lib/reveal.js';
import { Link } from 'react-router-dom';
import { demoApi } from '../../api/endpoints.js';
import { DemoChat } from '../whatsapp/DemoChat.jsx';
import { Icon } from '../ui/Icon.jsx';
import { Reveal } from '../ui/Reveal.jsx';
import icCheck from '../../assets/landing/ic-try-check.svg';
import { DEMO_PROFILE_KEY } from '../../lib/demoProfile.js';

/**
 * "Pruébalo con tu negocio": el visitante pega su sitio (o describe su negocio)
 * y en segundos chatea con un bot de SU negocio, sin registrarse. El perfil se
 * guarda en el navegador para que, si crea su cuenta, el registro inicial ya
 * venga lleno con lo que el bot aprendió.
 */


// "¿Prefieres ver un ejemplo?": el despacho legal es la demo por defecto; los
// demás arman un bot de ejemplo con el mismo flujo de "Lo describo".
const EXAMPLES = [
  { key: 'legal', label: 'Despacho legal', description: '' },
  {
    key: 'contador',
    label: 'Contador',
    description:
      'Despacho contable en Durango. Llevamos contabilidad, declaraciones mensuales y anuales para personas físicas y empresas, nómina y trámites ante el SAT. Contabilidad desde $1,200 al mes. Atendemos de lunes a viernes de 9 a 18 h.',
  },
  {
    key: 'consultora',
    label: 'Consultora',
    description:
      'Consultora de negocios en México. Ayudamos a pymes con planeación estratégica, procesos, finanzas y capacitación de equipos. Diagnóstico inicial gratuito de 45 minutos por videollamada; proyectos desde $15,000. Horario de lunes a viernes de 9 a 19 h.',
  },
  {
    key: 'agencia',
    label: 'Agencia',
    description:
      'Agencia de marketing digital. Manejamos redes sociales, campañas de Meta Ads y Google Ads, diseño y sitios web. Paquetes de redes desde $4,500 al mes. Llamada de diagnóstico gratis. Atendemos de lunes a sábado de 9 a 18 h.',
  },
];

const STEPS = ['Leyendo tu negocio…', 'Identificando tus servicios…', 'Escribiendo respuestas…', 'Entrenando a tu bot…'];

function learnedChips(p) {
  return [
    p.services?.length && `${p.services.length} ${p.services.length === 1 ? 'servicio' : 'servicios'}`,
    p.hours && 'Horario',
    p.location && 'Ubicación',
    p.basePricing && 'Precios',
    p.faqs?.length && `${p.faqs.length} preguntas frecuentes`,
  ].filter(Boolean);
}

export function TryYourBusiness() {
  const [mode, setMode] = useState('url'); // url | text
  const [url, setUrl] = useState('');
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null); // { profile, token }
  const resultRef = useRef(null);
  useRevealOnChange(result?.token, resultRef);

  // Mensajes de progreso mientras se arma el bot (tarda unos segundos).
  useEffect(() => {
    if (!loading) return undefined;
    setStep(0);
    const id = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 2200);
    return () => clearInterval(id);
  }, [loading]);

  const [example, setExample] = useState('legal');

  async function generate(e, override) {
    e?.preventDefault();
    setError('');
    const body = override || (mode === 'url' ? { url: url.trim() } : { description: text.trim() });
    if (!override) setExample('');
    if (!override && mode === 'url' && !body.url) return setError('Pega el enlace de tu sitio.');
    if (!override && mode === 'text' && body.description.length < 20) {
      return setError('Cuéntanos un poco más: qué vendes o qué servicios das, y dónde.');
    }
    setLoading(true);
    try {
      const data = await demoApi.profile(body);
      setResult(data);
      try {
        localStorage.setItem(DEMO_PROFILE_KEY, JSON.stringify({ ...data.profile, savedAt: Date.now() }));
      } catch {
        /* sin almacenamiento: el registro empieza vacío */
      }
    } catch (err) {
      const code = err.response?.data?.details?.code;
      setError(err.response?.data?.message || 'No pudimos armar tu demo. Intenta de nuevo.');
      if (['SOCIAL_URL', 'EMPTY_SITE', 'FETCH_FAILED', 'NOT_HTML'].includes(code)) setMode('text');
    } finally {
      setLoading(false);
    }
  }

  const p = result?.profile;

  function pickExample(ex) {
    setExample(ex.key);
    if (!ex.description) {
      setResult(null);
      setError('');
      return;
    }
    generate(null, { description: ex.description });
  }

  const tabBtn = (active) =>
    `inline-flex items-center gap-1.5 rounded-[10px] border px-4 py-2.5 text-sm font-semibold transition ${
      active
        ? 'border-night-700 bg-night-700 text-white dark:border-[#12a97f] dark:bg-[#12a97f] dark:text-night'
        : 'border-lp-line bg-lp-card text-lp-body hover:text-lp-ink'
    }`;

  return (
    <div className="site-container py-20 sm:py-24">
      <Reveal className="mx-auto max-w-[850px] text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-lp-eyebrow">Pruébalo antes de decidir</p>
        <h2 className="mt-[18px] text-balance font-display text-4xl font-semibold leading-[1.09] tracking-[-0.045em] text-lp-ink sm:text-5xl lg:text-[60px]">
          {p ? `Este es el bot de ${p.name}` : 'Pruébalo con tu propio negocio'}
        </h2>
        <p className="mx-auto mt-5 max-w-[680px] text-lg leading-[1.6] text-lp-body">
          {p
            ? 'Lo entrenamos con lo que encontramos de tu negocio. Escríbele como si fueras un cliente. En tu cuenta lo afinas con tus propias respuestas.'
            : 'Pega el enlace de tu sitio o cuéntanos qué haces. Lo leemos, entrenamos un bot con tu información y lo pruebas aquí mismo, como si fueras tu cliente.'}
        </p>
      </Reveal>

      <Reveal className="mt-11 grid gap-10 overflow-hidden rounded-[28px] bg-lp-mint p-5 sm:p-8 lg:grid-cols-2 lg:rounded-[36px] lg:p-[54px] [&>*]:min-w-0">
        {/* Formulario */}
        <div className="self-center rounded-3xl border border-lp-line bg-lp-card p-6 sm:p-[30px]">
          {!p ? (
            <>
              <form onSubmit={generate} noValidate>
                <div role="tablist" aria-label="Cómo quieres darnos tu información" className="flex flex-wrap gap-[7px]">
                  {[
                    ['url', 'Tengo sitio web'],
                    ['text', 'Lo describo'],
                  ].map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      role="tab"
                      aria-selected={mode === val}
                      onClick={() => {
                        setMode(val);
                        setError('');
                      }}
                      className={tabBtn(mode === val)}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <label htmlFor="try-input" className="mt-6 block text-[13px] font-semibold text-lp-ink">
                  Información de tu negocio
                </label>
                {mode === 'url' ? (
                  <input
                    id="try-input"
                    type="url"
                    inputMode="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://tu-sitio.com"
                    maxLength={300}
                    disabled={loading}
                    className="mt-3 w-full rounded-[10px] border border-[#cad9d1] bg-[#f8fafc] p-[15px] text-base text-lp-ink outline-none transition placeholder:text-[#757575] focus:border-[#12a97f] focus:ring-2 focus:ring-[#12a97f]/25 dark:border-lp-line dark:bg-night/60"
                  />
                ) : (
                  <textarea
                    id="try-input"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    rows={4}
                    maxLength={1500}
                    placeholder="Ej. Somos una panadería en el centro de Durango. Hacemos pan dulce y pasteles por encargo desde $350. Abrimos de lunes a sábado de 7 a 21."
                    disabled={loading}
                    className="mt-3 w-full resize-none rounded-[10px] border border-[#cad9d1] bg-[#f8fafc] p-[15px] text-[15px] text-lp-ink outline-none transition placeholder:text-[#757575] focus:border-[#12a97f] focus:ring-2 focus:ring-[#12a97f]/25 dark:border-lp-line dark:bg-night/60"
                  />
                )}

                {error && (
                  <p className="mt-3 flex items-start gap-1.5 text-sm text-red-600 dark:text-red-400" role="alert">
                    <Icon name="alert" size={15} className="mt-0.5 shrink-0" /> {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="shine-cta mt-3 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[11px] bg-[#0a6b4f] px-5 py-3.5 text-[15px] font-semibold text-white transition hover:bg-[#0c7d5c] disabled:opacity-70"
                >
                  {loading ? (
                    <>
                      <Icon name="spinner" size={17} className="animate-spin" /> {STEPS[step]}
                    </>
                  ) : (
                    'Crear mi bot de prueba ↗'
                  )}
                </button>
                <p className="mt-3 text-xs leading-[1.6] text-lp-faint">
                  Sin registrarte · 30 segundos · No guardamos tu información hasta que crees tu cuenta.
                </p>
              </form>

              <hr className="mt-6 border-lp-line" />
              <p className="mt-6 text-base text-lp-ink">¿Prefieres ver un ejemplo?</p>
              <div className="mt-3 flex flex-wrap gap-[7px]">
                {EXAMPLES.map((ex) => (
                  <button
                    key={ex.key}
                    type="button"
                    disabled={loading}
                    aria-pressed={example === ex.key}
                    onClick={() => pickExample(ex)}
                    className={tabBtn(example === ex.key)}
                  >
                    {ex.label}
                  </button>
                ))}
              </div>
              <p className="mt-3 text-xs text-lp-body">Explora un ejemplo de respuesta por industria.</p>
            </>
          ) : (
            <div ref={resultRef} className="animate-fade-up">
              {learnedChips(p).length > 0 && (
                <>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-lp-faint">Tu bot ya aprendió</p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {learnedChips(p).map((c) => (
                      <li
                        key={c}
                        className="inline-flex items-center gap-1.5 rounded-full bg-lp-mint-2 px-3 py-1 text-sm font-semibold text-lp-deep"
                      >
                        <Icon name="check" size={14} /> {c}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to="/registro?desde=demo"
                  className="shine-cta inline-flex min-h-[52px] items-center justify-center rounded-[11px] bg-[#0a6b4f] px-5 py-3.5 text-[15px] font-semibold text-white transition hover:bg-[#0c7d5c]"
                >
                  Activar este bot gratis ↗
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setResult(null);
                    setError('');
                    setExample('legal');
                  }}
                  className="text-sm font-medium text-lp-body underline-offset-2 hover:text-lp-ink hover:underline"
                >
                  Probar con otro negocio
                </button>
              </div>
              <p className="mt-4 text-xs leading-[1.6] text-lp-faint">
                Al crear tu cuenta, todo lo que aprendió ya viene cargado. Luego lo conectas a tu WhatsApp, a tu Messenger o
                a tu sitio web.
              </p>
            </div>
          )}
        </div>

        {/* Teléfono con el chat de prueba (real, no una imagen) */}
        <div className="relative flex min-h-[470px] flex-col items-center justify-center gap-5 py-4 lg:gap-0">
          <div aria-hidden="true" className="absolute left-1/2 top-1/2 size-[480px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-lp-ring sm:size-[622px]" />
          <div aria-hidden="true" className="absolute left-1/2 top-1/2 size-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-lp-ring sm:size-[481px]" />
          <div className="relative w-full max-w-[340px] -rotate-2 overflow-hidden rounded-[32px] border-8 border-night-600 shadow-[0_30px_60px_rgba(10,107,79,0.14)] [&>div]:rounded-none [&>div]:border-0 [&>div]:shadow-none">
            {p ? (
              <DemoChat
                key={result.token}
                className="w-full"
                heightClass="h-[400px]"
                botName={p.botName}
                welcome={`¡Hola! Soy el asistente de ${p.name}. Pregúntame lo que te preguntaría un cliente.`}
                starters={(p.faqs || []).map((f) => f.question).slice(0, 3)}
                sendFn={(msg, history) => demoApi.send(msg, history, result.token)}
                cta={{ text: 'Este bot ya conoce tu negocio.', to: '/registro?desde=demo', label: 'Activarlo gratis' }}
                inputLabel={`Mensaje para el bot de ${p.name}`}
              />
            ) : (
              <DemoChat className="w-full" heightClass="h-[400px]" botName="Asistente Legal" />
            )}
          </div>
          {/* "Atención 24/7": debajo del teléfono en celular/tablet (para no tapar el
              campo de mensaje); flotando a un costado en desktop. */}
          <div className="relative flex items-center gap-2.5 rounded-2xl border border-lp-line bg-lp-card p-3 shadow-[0_14px_20px_rgba(10,107,79,0.09)] lg:absolute lg:right-0 lg:top-[56%] xl:right-4">
            <span className="grid size-11 place-items-center rounded-xl bg-[#d1fae7]">
              <img src={icCheck} alt="" width={24} height={24} />
            </span>
            <span>
              <span className="block text-base font-bold leading-6 text-lp-ink">Atención 24/7</span>
              <span className="block text-xs text-lp-faint">Tu negocio sigue.</span>
            </span>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
