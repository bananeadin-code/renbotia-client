import { useEffect, useState, useRef } from 'react';
import { revealInView, revealNewItem } from '../../lib/reveal.js';
import { setAccessToken } from '../../api/axios.js';
import { useNavigate } from 'react-router-dom';
import { onboardingApi, planApi, botConfigApi } from '../../api/endpoints.js';
import { useBusinessStore } from '../../store/businessStore.js';
import { toast } from '../../store/toastStore.js';
import { PlanCards, CycleToggle } from '../../components/PlanCards.jsx';
import { readPlanIntent, clearPlanIntent } from '../../lib/planIntent.js';
import { CheckoutDialog } from '../../components/billing/CheckoutDialog.jsx';
import { Button, Input, Select, Textarea, Alert, Spinner } from '../../components/ui/index.jsx';
import { Icon } from '../../components/ui/Icon.jsx';
import { Logo } from '../../components/ui/Logo.jsx';
import { ThemeToggle } from '../../components/ui/ThemeToggle.jsx';
import { limitsFor } from '../../lib/planLimits.js';
import { DEMO_PROFILE_KEY } from '../../lib/demoProfile.js';
import { clearReferral } from '../../lib/referral.js';
import { ImportTraining } from '../../components/business/ImportTraining.jsx';

const STEPS = ['Tu negocio', 'Elige un plan', 'Entrena tu bot'];

// Progreso del onboarding guardado en el navegador: si el usuario abandona a la
// mitad, al volver retoma donde quedó en vez de empezar de cero.
const SAVE_KEY = 'renbotia:onboarding';
const loadSaved = () => {
  try {
    return JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
  } catch {
    return null;
  }
};
const clearSaved = () => {
  try {
    localStorage.removeItem(SAVE_KEY);
    localStorage.removeItem(DEMO_PROFILE_KEY); // la demo ya se usó para crear el negocio
    clearReferral(); // el referido ya quedó registrado en la cuenta
  } catch {
    /* noop */
  }
};
const INDUSTRIES = [
  { value: 'legal', label: 'Despacho legal' },
  { value: 'contable', label: 'Contable / fiscal' },
  { value: 'consultoria', label: 'Consultoría' },
  { value: 'agencia', label: 'Agencia' },
  { value: 'otro', label: 'Otro (especificar)' },
];
const TONES = [
  { value: 'formal', label: 'Formal' },
  { value: 'cercano', label: 'Cercano' },
  { value: 'neutral', label: 'Neutral' },
  { value: 'tecnico', label: 'Técnico' },
];

export default function OnboardingWizard() {
  const navigate = useNavigate();
  useEffect(() => {
    document.title = 'Configura tu negocio | RenBotIA';
  }, []);
  const loadBusiness = useBusinessStore((s) => s.load);

  const saved = loadSaved(); // progreso previo (si abandonó a la mitad)

  const [step, setStep] = useState(saved?.step ?? 0);
  const cardRef = useRef(null);
  const firstStep = useRef(true);
  // Al cambiar de paso (no al cargar), la pantalla vuelve al inicio de la tarjeta.
  useEffect(() => {
    if (firstStep.current) {
      firstStep.current = false;
      return;
    }
    setTimeout(() => revealInView(cardRef.current, { minVisible: 10000 }), 60);
  }, [step]);
  const [plans, setPlans] = useState([]);
  const [pricing, setPricing] = useState(null);
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (error) setTimeout(() => revealInView(cardRef.current), 60);
  }, [error]);
  // Pago embebido del plan (modal), en vez de redirigir a Stripe.
  const [checkout, setCheckout] = useState(null);

  // Si el usuario ya tiene negocio, no debería estar aquí (y limpiamos el
  // progreso guardado). Si retoma un onboarding a medias, se lo avisamos.
  useEffect(() => {
    onboardingApi.status().then(({ hasBusiness }) => {
      if (hasBusiness) {
        clearSaved();
        navigate('/dashboard', { replace: true });
      }
    });
    planApi
      .list()
      .then((data) => {
        setPlans(data.plans);
        setPricing(data.pricing || null);
      })
      .finally(() => setLoadingPlans(false));
    if (saved && (saved.step > 0 || saved.business?.name)) {
      toast.info('Retomamos tu progreso donde lo dejaste.');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  // Si viene de "Pruébalo con tu negocio" (landing), arrancamos con lo que el bot
  // ya aprendió de su sitio o descripción (vale por 2 días).
  const [demo] = useState(() => {
    if (saved) return null;
    try {
      const d = JSON.parse(localStorage.getItem(DEMO_PROFILE_KEY) || 'null');
      return d?.name && Date.now() - (d.savedAt || 0) < 2 * 24 * 60 * 60 * 1000 ? d : null;
    } catch {
      return null;
    }
  });
  const [business, setBusiness] = useState(
    saved?.business ??
      (demo
        ? { name: demo.name, industry: 'otro', industryOther: demo.sector || '', whatsappNumber: '' }
        : { name: '', industry: 'legal', industryOther: '', whatsappNumber: '' })
  );
  // Plan elegido en Precios (si llegó desde ahí) o el guardado del progreso.
  const [intent] = useState(() => readPlanIntent());
  const [planKey, setPlanKey] = useState(saved?.planKey ?? intent?.planKey ?? 'free');
  const [cycle, setCycle] = useState(saved?.cycle ?? intent?.cycle ?? 'mensual');
  const [bot, setBot] = useState(
    saved?.bot ??
      (demo
        ? {
            botName: demo.botName || '',
            tone: 'cercano',
            hours: demo.hours || '',
            location: demo.location || '',
            services: demo.services || [],
            basePricing: demo.basePricing || '',
          }
        : { botName: '', tone: 'cercano', hours: '', location: '' })
  );
  const [faqs, setFaqs] = useState(
    saved?.faqs ??
      (demo?.faqs?.length
        ? demo.faqs.map((f) => ({ question: f.question, answer: f.answer }))
        : [
            { question: '', answer: '' },
            { question: '', answer: '' },
          ])
  );
  useEffect(() => {
    if (demo) toast.info(`Cargamos lo que tu bot aprendió de ${demo.name}. Revísalo y ajusta lo que quieras.`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persiste el progreso en el navegador ante cada cambio.
  useEffect(() => {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({ step, business, planKey, cycle, bot, faqs }));
    } catch {
      /* sin persistencia disponible: no bloquea el onboarding */
    }
  }, [step, business, planKey, cycle, bot, faqs]);

  const limits = limitsFor(planKey);
  const faqMax = limits.maxFaqs == null ? 5 : limits.maxFaqs; // en onboarding cap visual a 5
  const isFree = planKey === 'free';

  function updateFaq(i, field, value) {
    setFaqs((prev) => prev.map((f, idx) => (idx === i ? { ...f, [field]: value } : f)));
  }
  // "Entrénalo con lo que ya tienes" también en el registro inicial.
  const [importOpen, setImportOpen] = useState(false);
  function applyImport(sel) {
    const current = faqs.filter((f) => f.question.trim() || f.answer.trim());
    const known = new Set(current.map((f) => f.question.trim().toLowerCase()));
    const fresh = sel.faqs.filter((f) => !known.has(f.question.trim().toLowerCase()));
    const merged = [...current, ...fresh].slice(0, faqMax);
    setFaqs(merged.length ? merged : [{ question: '', answer: '' }]);
    setBot((b) => ({
      ...b,
      hours: sel.hours || b.hours,
      location: sel.location || b.location,
      tone: sel.tone && limits.tone ? sel.tone : b.tone,
      services: [...new Set([...(b.services || []), ...(sel.services || [])])],
      basePricing: sel.basePricing || b.basePricing,
    }));
    toast.success('Listo. Revisa lo que se cargó; puedes ajustarlo después en Entrenamiento.');
  }

  const faqsListRef = useRef(null);
  function addFaq() {
    if (faqs.length >= faqMax) return;
    setFaqs([...faqs, { question: '', answer: '' }]);
    revealNewItem(faqsListRef.current);
  }
  function removeFaq(i) {
    setFaqs(faqs.filter((_, idx) => idx !== i));
  }

  // El paso "Tu negocio" es OMITIBLE (se completa luego en el panel); el plan sí
  // debe elegirse; el paso del bot también es opcional.
  const canNext = step === 0 || (step === 1 && Boolean(planKey)) || step === 2;

  async function handleFinish() {
    setError('');
    setSubmitting(true);
    try {
      const cleanFaqs = faqs
        .filter((f) => f.question.trim() && f.answer.trim())
        .slice(0, limits.maxFaqs ?? undefined);
      const botConfig = {
        // Si se omite todo, va undefined (el schema exige min(1) cuando se envía).
        botName: bot.botName || business.name || undefined,
        tone: limits.tone ? bot.tone : 'neutral', // Free siempre neutral
        faqs: cleanFaqs,
        businessInfo: {
          hours: bot.hours,
          location: bot.location,
          // Lo que la demo aprendió (no se edita en este asistente; sí en Entrenamiento).
          ...(bot.services?.length ? { services: bot.services } : {}),
          ...(bot.basePricing ? { basePricing: bot.basePricing } : {}),
        },
      };

      if (isFree) {
        // El plan Free se activa al instante, sin Stripe.
        const done = await onboardingApi.complete({ business, planKey, botConfig });
        if (done?.accessToken) setAccessToken(done.accessToken); // la sesión ahora es de dueño
        clearSaved();
        clearPlanIntent();
        await loadBusiness();
        navigate('/dashboard', { replace: true });
        return;
      }

      // Planes de pago ("tarjeta primero"): se crea la cuenta en Free, y luego se
      // abre el pago: agregar tarjeta → cobrar → mejora al plan elegido. Si cierra
      // el pago, su cuenta queda en Free y puede mejorar desde Facturación.
      const done = await onboardingApi.complete({ business, planKey: 'free', botConfig });
      if (done?.accessToken) setAccessToken(done.accessToken); // la sesión ahora es de dueño
      clearSaved();
      await loadBusiness();
      const plan = plans.find((p) => p.key === planKey);
      clearPlanIntent();
      setCheckout({
        kind: 'plan',
        planKey,
        cycle,
        itemName: `Plan ${plan?.name || ''}${cycle === 'anual' ? ' anual' : ''}`.trim(),
        amountMXN: cycle === 'anual' ? plan?.annual?.priceMXN ?? 0 : plan?.priceMXN ?? 0,
        botConfig,
      });
      setSubmitting(false);
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo completar el onboarding');
      setSubmitting(false);
    }
  }

  // Tras pagar: ya en el plan de pago, se reaplica lo que Free había recortado
  // (tono, preguntas extra) y se entra al panel.
  async function onPaidSuccess() {
    const cfg = checkout?.botConfig;
    setCheckout(null);
    if (cfg) {
      await botConfigApi.update({ tone: cfg.tone, faqs: cfg.faqs }).catch(() => {});
    }
    await loadBusiness();
    // Pagó un plan: página de gracias (manda la conversión de compra).
    navigate('/gracias-suscripcion', { replace: true });
  }

  // Cerró el pago sin pagar: su cuenta ya existe en Free.
  function onCheckoutClose() {
    setCheckout(null);
    toast.info('Tu cuenta quedó en el plan Free. Puedes mejorar cuando quieras desde Facturación.');
    navigate('/dashboard', { replace: true });
  }

  return (
    <div className="min-h-screen bg-canvas px-4 py-8">
      {/* El paso de planes usa más ancho: tres tarjetas en 768 px quedaban altas y estrechas. */}
      <div className={`mx-auto transition-[max-width] duration-300 ${step === 1 ? 'max-w-6xl' : 'max-w-3xl'}`}>
        <div className="relative flex justify-center">
          <Logo size={30} />
          <div className="absolute right-0 top-0">
            <ThemeToggle />
          </div>
        </div>

        {/* Stepper */}
        <div className="mt-6 flex items-center justify-center gap-2">
          {STEPS.map((label, i) => (
            <div key={label} className="flex items-center gap-2">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold transition ${
                  i < step
                    ? 'bg-brand-600 text-white'
                    : i === step
                      ? 'bg-brand-600 text-white ring-4 ring-brand-100'
                      : 'bg-surface2 text-muted'
                }`}
              >
                {i < step ? <Icon name="check" size={16} /> : i + 1}
              </div>
              <span className={`hidden text-sm sm:block ${i === step ? 'font-semibold text-fg' : 'text-subtle'}`}>
                {label}
              </span>
              {i < STEPS.length - 1 && <span className="h-px w-6 bg-line" />}
            </div>
          ))}
        </div>

        <div ref={cardRef} className="mt-8 rounded-xl border border-line bg-surface p-6 shadow-card sm:p-8">
          {error && (
            <div className="mb-4">
              <Alert variant="error">{error}</Alert>
            </div>
          )}

          {/* Paso 1: negocio */}
          {step === 0 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-fg">Cuéntanos de tu negocio</h2>
              <p className="text-sm text-muted">
                Todo esto es opcional: puedes <strong>omitirlo</strong> y completarlo después desde
                el panel. Elegir plan es el único paso necesario.
              </p>
              <Input
                label="Nombre del negocio"
                value={business.name}
                onChange={(e) => setBusiness({ ...business, name: e.target.value })}
                placeholder="Ej. Bufete Herrera & Asociados"
              />
              <Select
                label="Rubro"
                value={business.industry}
                onChange={(e) => setBusiness({ ...business, industry: e.target.value })}
              >
                {INDUSTRIES.map((i) => (
                  <option key={i.value} value={i.value}>
                    {i.label}
                  </option>
                ))}
              </Select>
              {business.industry === 'otro' && (
                <Input
                  label="Especifica tu sector"
                  value={business.industryOther}
                  onChange={(e) => setBusiness({ ...business, industryOther: e.target.value })}
                  placeholder="Ej. Restaurante, cafetería, tienda…"
                  maxLength={60}
                />
              )}
              <div>
                <Input
                  label="WhatsApp de tu negocio"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={business.whatsappNumber}
                  onChange={(e) => setBusiness({ ...business, whatsappNumber: e.target.value })}
                  placeholder="+52 618 123 4567"
                />
                <p className="mt-1 text-xs text-muted">
                  Opcional. Conectar tu WhatsApp para que el bot conteste lo haces después, en Conexiones.
                </p>
              </div>
            </div>
          )}

          {/* Paso 2: plan */}
          {step === 1 && (
            <div>
              <h2 className="mb-4 text-lg font-bold text-fg">Elige tu plan</h2>
              {loadingPlans ? (
                <div className="flex justify-center py-10">
                  <Spinner className="text-brand-600" />
                </div>
              ) : (
                <>
                  <CycleToggle cycle={cycle} onChange={setCycle} pricing={pricing} className="mb-6" />
                  <PlanCards plans={plans} selectedKey={planKey} onSelect={setPlanKey} ctaLabel="Seleccionar" cycle={cycle} />
                </>
              )}
              <p className="mt-4 text-center text-xs text-subtle">
                El plan Free se activa al instante. Los planes de pago se cobran con tarjeta de forma
                segura con Stripe; primero guardas tu tarjeta y después confirmas el pago.
              </p>
            </div>
          )}

          {/* Paso 3: bot */}
          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-fg">Configura tu bot</h2>
              <p className="text-sm text-muted">
                Opcional: puedes dejarlo vacío y entrenar tu bot más tarde desde{' '}
                <strong>Entrenamiento</strong> en el panel.
              </p>
              <button
                type="button"
                onClick={() => setImportOpen(true)}
                className="flex w-full items-center gap-3 rounded-xl border border-brand-400/40 bg-brand-500/[0.06] p-3 text-left transition hover:border-brand-500"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-fg text-canvas shadow-card">
                  <Icon name="sparkles" size={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-fg">Ahórrate escribir: impórtalo</span>
                  <span className="block text-xs text-muted">Desde tus chats de WhatsApp, tu sitio o tu menú.</span>
                </span>
                <Icon name="chevronRight" size={16} className="text-subtle" />
              </button>
              <ImportTraining
                open={importOpen}
                onClose={() => setImportOpen(false)}
                allow={{ tone: limits.tone, extraContext: false }}
                faqRoom={Math.max(0, faqMax - faqs.filter((f) => f.question.trim() || f.answer.trim()).length)}
                onApply={applyImport}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Nombre del bot"
                  value={bot.botName}
                  onChange={(e) => setBot({ ...bot, botName: e.target.value })}
                  placeholder="Ej. Asistente Herrera"
                />
                {limits.tone ? (
                  <Select label="Tono" value={bot.tone} onChange={(e) => setBot({ ...bot, tone: e.target.value })}>
                    {TONES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </Select>
                ) : (
                  <Input label="Tono" value="Neutral (plan Free)" disabled />
                )}
                <Input
                  label="Horario de atención"
                  value={bot.hours}
                  onChange={(e) => setBot({ ...bot, hours: e.target.value })}
                  placeholder="Lun-Vie 9:00-18:00"
                />
                <Input
                  label="Ubicación"
                  value={bot.location}
                  onChange={(e) => setBot({ ...bot, location: e.target.value })}
                  placeholder="Centro, Durango"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium text-fg">
                    Preguntas frecuentes (hasta {faqMax})
                  </span>
                  <Button size="sm" variant="secondary" onClick={addFaq} disabled={faqs.length >= faqMax}>
                    <Icon name="plus" size={16} />
                    Agregar
                  </Button>
                </div>
                <div ref={faqsListRef} className="space-y-3">
                  {faqs.slice(0, faqMax).map((faq, i) => (
                    <div key={i} data-list-item className="rounded-lg border border-line p-3 transition-shadow">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-medium text-muted">FAQ {i + 1}</span>
                        {faqs.length > 1 && (
                          <button
                            onClick={() => removeFaq(i)}
                            className="text-xs text-red-500 hover:underline"
                          >
                            Quitar
                          </button>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Input
                          placeholder="Pregunta (ej. ¿Cuánto cuesta una consulta?)"
                          value={faq.question}
                          onChange={(e) => updateFaq(i, 'question', e.target.value)}
                        />
                        <Textarea
                          rows={2}
                          placeholder="Respuesta"
                          value={faq.answer}
                          onChange={(e) => updateFaq(i, 'answer', e.target.value)}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Navegación */}
          <div className="mt-8 flex items-center justify-between gap-2">
            <Button
              variant="ghost"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0 || submitting}
            >
              Atrás
            </Button>
            {step < STEPS.length - 1 ? (
              <div className="flex items-center gap-2">
                {/* El paso "Tu negocio" se puede omitir para hacerlo después. */}
                {step === 0 && (
                  <Button variant="ghost" onClick={() => setStep(1)}>
                    Omitir por ahora
                  </Button>
                )}
                <Button onClick={() => setStep((s) => s + 1)} disabled={!canNext}>
                  Continuar
                </Button>
              </div>
            ) : (
              <Button onClick={handleFinish} disabled={submitting}>
                {submitting
                  ? isFree
                    ? 'Activando…'
                    : 'Abriendo pago…'
                  : isFree
                    ? 'Activar gratis'
                    : 'Ir a pagar'}
                {!submitting && <Icon name={isFree ? 'check' : 'card'} size={18} />}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Pago del plan: primero la tarjeta, luego el cobro (sin salir del sitio). */}
      {checkout && (
        <CheckoutDialog
          open={Boolean(checkout)}
          onClose={onCheckoutClose}
          kind={checkout.kind}
          planKey={checkout.planKey}
          cycle={checkout.cycle}
          itemName={checkout.itemName}
          amountMXN={checkout.amountMXN}
          onSuccess={onPaidSuccess}
        />
      )}
    </div>
  );
}
