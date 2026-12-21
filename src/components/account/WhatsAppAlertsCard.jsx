import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ownerAlertsApi } from '../../api/endpoints.js';
import { toast } from '../../store/toastStore.js';
import { Card, Button } from '../ui/index.jsx';
import { Icon } from '../ui/Icon.jsx';
import { SUPPORT_WA, supportWaLink } from '../../lib/support.js';

/**
 * Avisos por WhatsApp al dueño (Pro/Elite): cuando un cliente está listo para
 * comprar, pide hablar con una persona o lleva rato esperando. Llegan desde el
 * WhatsApp de RenBotIA. Para activarlos, el dueño manda un código a ese número.
 */
export function WhatsAppAlertsCard() {
  const [s, setS] = useState(null);
  const [code, setCode] = useState(null); // { code, expiresAt }
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    ownerAlertsApi.get().then(setS).catch(() => setS({ configured: false }));
  }, []);

  // Mientras hay un código vigente, revisa cada 4 s si ya llegó a RenBotIA.
  useEffect(() => {
    if (!code) return undefined;
    const t = setInterval(async () => {
      if (Date.now() > new Date(code.expiresAt).getTime()) {
        setCode(null);
        return;
      }
      try {
        const d = await ownerAlertsApi.get();
        if (d.linked) {
          setS(d);
          setCode(null);
          toast.success('¡Listo! Los avisos llegarán a tu WhatsApp.');
        }
      } catch {
        /* reintenta en la siguiente vuelta */
      }
    }, 4000);
    return () => clearInterval(t);
  }, [code]);

  if (!s?.configured || !SUPPORT_WA) return null;

  async function run(fn, ok) {
    setBusy(true);
    try {
      const d = await fn();
      if (d) setS(d);
      if (ok) toast.success(ok);
    } catch (err) {
      if (err.response?.data?.details?.code !== 'STEP_UP_REQUIRED') {
        toast.error(err.response?.data?.message || 'No se pudo guardar.');
      }
    } finally {
      setBusy(false);
    }
  }

  const getCode = () =>
    run(async () => {
      setCode(await ownerAlertsApi.code());
    });

  return (
    <Card>
      <div className="flex items-start gap-3">
        <Icon name="whatsapp" size={22} className="mt-0.5 shrink-0 text-brand-600" />
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold text-fg">Avisos por WhatsApp</h2>
          <p className="mt-1 text-sm text-muted">
            Te escribimos a tu WhatsApp cuando un cliente está listo para comprar, pide hablar con una persona o lleva
            rato esperando respuesta. Además de los correos de siempre.
          </p>
        </div>
      </div>

      {!s.available ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface2/50 p-3">
          <p className="text-sm text-muted">Disponible en los planes Pro y Elite.</p>
          <Link to="/dashboard/facturacion" className="text-sm font-semibold text-brand-700 hover:underline dark:text-brand-300">
            Ver planes
          </Link>
        </div>
      ) : s.linked ? (
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line p-3">
            <div className="text-sm">
              <div className="font-medium text-fg">Llegan a {s.number}</div>
              <div className="text-muted">{s.enabled ? 'Activados' : 'En pausa'}</div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={s.enabled}
              aria-label="Avisos por WhatsApp"
              disabled={busy}
              onClick={() => run(() => ownerAlertsApi.update(!s.enabled), s.enabled ? 'Avisos en pausa.' : 'Avisos activados.')}
              className={`relative h-7 w-12 shrink-0 rounded-full transition ${s.enabled ? 'bg-brand-600' : 'bg-line'}`}
            >
              <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${s.enabled ? 'left-[22px]' : 'left-0.5'}`} />
            </button>
          </div>
          {s.lastError && <p className="text-xs text-amber-700 dark:text-amber-300">El último aviso no se pudo entregar. Si sigue pasando, escríbenos.</p>}
          <div className="flex flex-wrap gap-3 text-sm">
            <button type="button" onClick={getCode} disabled={busy} className="font-medium text-brand-700 hover:underline dark:text-brand-300">
              Cambiar de número
            </button>
            <button type="button" onClick={() => run(() => ownerAlertsApi.remove(), 'Número quitado.')} disabled={busy} className="font-medium text-red-700 hover:underline dark:text-red-300">
              Quitar número
            </button>
          </div>
        </div>
      ) : !code ? (
        <div className="mt-4">
          <Button onClick={getCode} disabled={busy}>
            Activar en mi WhatsApp
          </Button>
        </div>
      ) : null}

      {code && (
        <div className="mt-4 space-y-3 rounded-xl border border-brand-400/40 bg-brand-500/[0.05] p-4">
          <p className="text-sm text-fg">
            Desde el WhatsApp donde quieres recibir los avisos, mándanos este código. Vence en 10 minutos.
          </p>
          <div className="text-center font-mono text-2xl font-bold tracking-widest text-fg">{code.code}</div>
          <a
            href={supportWaLink(code.code)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-brand-700 px-4 text-sm font-semibold text-white hover:bg-brand-800"
          >
            <Icon name="whatsapp" size={16} /> Enviar código por WhatsApp
          </a>
          <p className="text-center text-xs text-muted">Esperando tu mensaje… esta pantalla se actualiza sola.</p>
        </div>
      )}
    </Card>
  );
}
