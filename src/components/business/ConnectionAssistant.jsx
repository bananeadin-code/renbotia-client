import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useBusinessStore } from '../../store/businessStore.js';
import { Card } from '../ui/index.jsx';
import { Icon } from '../ui/Icon.jsx';
import { BookingButton } from '../support/BookingButton.jsx';
import { SUPPORT_WA, supportWaLink } from '../../lib/support.js';

// Requisitos que evitan que el usuario se atore a mitad de la conexión (el punto
// de mayor abandono). Se confirman antes de abrir el modal de Meta.
const CHECKLIST = [
  {
    key: 'numero',
    title: 'Tengo un número dedicado',
    detail: 'Un chip o número que usarás solo para el bot (no tu WhatsApp personal).',
  },
  {
    key: 'libre',
    title: 'No está activo en WhatsApp',
    detail: 'Ese número no debe tener una cuenta activa en WhatsApp ni WhatsApp Business. Si la tiene, elimínala primero desde la app.',
  },
  {
    key: 'senal',
    title: 'Puedo recibir SMS o llamada',
    detail: 'Meta te enviará un código de verificación a ese número. Ten el teléfono a la mano.',
  },
];

// Atascos frecuentes (los que vimos en la práctica) con su solución, para que el
// usuario no se rinda ante un error de Meta.
const BLOCKERS = [
  // (también se muestran en Ayuda: CONNECTION_FAQ)
  {
    q: 'No me llega el código de verificación',
    a: 'Espera 1–2 minutos y prueba la opción de llamada. Si el número es nuevo, a veces tarda en activarse; intenta de nuevo más tarde. Evita pedir muchos códigos seguidos: Meta limita los intentos.',
  },
  {
    q: 'Dice que el número ya está registrado',
    a: 'Ese número ya tiene una cuenta de WhatsApp. Abre WhatsApp (o WhatsApp Business) en un teléfono, entra a Ajustes y elimina esa cuenta; luego vuelve a intentar la conexión aquí.',
  },
  {
    q: 'No me deja elegir o crear el portafolio',
    a: 'En la ventana de Meta, elige “Crear un portafolio nuevo” en lugar de reutilizar uno existente. Usa un nombre simple, sin acentos ni símbolos.',
  },
  {
    q: 'Cerré la ventana o se quedó cargando',
    a: 'No pasa nada: no se conectó nada a medias. Vuelve a pulsar “Conectar WhatsApp” y repite el proceso con calma.',
  },
];

export const CONNECTION_FAQ = BLOCKERS;

/**
 * Checklist "Antes de conectar": va DENTRO de la tarjeta de WhatsApp, encima del
 * botón. Cuando el usuario marca los 3 puntos, avisa (onReadyChange) para que el
 * contenedor lo reemplace por el flujo de conexión. Se recuerda en el navegador.
 */
export function ConnectionChecklist({ onReadyChange }) {
  const business = useBusinessStore((s) => s.business);
  const storageKey = `rb_conn_ready_${business?.id || business?._id || 'x'}`;
  const [checked, setChecked] = useState({});

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) setChecked(JSON.parse(raw));
    } catch {
      /* sin persistencia: se empieza vacío */
    }
  }, [storageKey]);

  useEffect(() => {
    onReadyChange?.(CHECKLIST.every((c) => checked[c.key]));
  }, [checked, onReadyChange]);

  function toggle(key) {
    setChecked((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        /* modo privado: no persiste */
      }
      return next;
    });
  }

  return (
    <div>
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-500/10 text-brand-600">
          <Icon name="checkCircle" size={17} />
        </span>
        <h3 className="font-semibold text-fg">Antes de conectar (2 minutos)</h3>
      </div>
      <p className="mt-1 text-sm text-muted">
        Confirma estos puntos para que la conexión salga a la primera. Al marcar los tres, se activa
        el botón para conectar.
      </p>

      <div className="mt-3 space-y-2">
        {CHECKLIST.map((item) => {
          const on = Boolean(checked[item.key]);
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => toggle(item.key)}
              aria-pressed={on}
              className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition ${
                on ? 'border-brand-400/60 bg-brand-500/[0.06]' : 'border-line bg-surface hover:border-brand-300'
              }`}
            >
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                  on ? 'border-brand-500 bg-brand-500 text-white' : 'border-line text-transparent'
                }`}
              >
                <Icon name="check" size={13} />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-medium text-fg">{item.title}</span>
                <span className="block text-xs text-muted">{item.detail}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Ayuda de conexión (secundaria, va DEBAJO de la tarjeta): soluciones a atascos
 * comunes y una vía de contacto directa para no perder a un interesado.
 */
export function ConnectionHelp() {
  // Videollamada si la tiene incluida y no la ha tenido; si no, mensaje desde Ayuda.
  const orientation = useBusinessStore((s) => s.subscription?.orientation);
  const canBook = orientation?.included && !orientation?.done && orientation?.bookingUrl;
  return (
    <Card className="space-y-5">
      <div>
        <h3 className="text-sm font-semibold text-fg">¿Se atoró la conexión? Soluciones rápidas</h3>
        <div className="mt-2 space-y-1.5">
          {BLOCKERS.map((b) => (
            <details key={b.q} className="group rounded-lg border border-line bg-surface2/40 px-3 py-2">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-medium text-fg">
                {b.q}
                <Icon
                  name="chevronRight"
                  size={15}
                  className="shrink-0 text-subtle transition group-open:rotate-90"
                />
              </summary>
              <p className="mt-1.5 text-sm text-muted">{b.a}</p>
            </details>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand-400/30 bg-brand-500/[0.05] p-3">
        <p className="text-sm text-muted">
          <span className="font-medium text-fg">¿Prefieres que lo hagamos contigo?</span>{' '}
          {canBook
            ? 'Agenda una videollamada gratis y conectamos tu número juntos.'
            : 'Escríbenos y te ayudamos a conectar tu número sin complicaciones.'}
        </p>
        {canBook ? (
          <BookingButton url={orientation.bookingUrl} label="Agendar videollamada" className="shrink-0" />
        ) : (
          <Link
            to="/dashboard/ayuda"
            className="shrink-0 rounded-lg bg-brand-700 px-3 py-2 text-sm font-semibold text-white transition hover:bg-brand-800"
          >
            Pedir ayuda
          </Link>
        )}
      </div>

      {SUPPORT_WA && (
        <a
          href={supportWaLink('Hola, se me atoró la conexión de WhatsApp en RenBotIA. Te mando una captura.')}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between gap-3 rounded-xl border border-line p-3 text-sm transition hover:bg-surface2"
        >
          <span className="flex items-center gap-2.5">
            <Icon name="whatsapp" size={18} className="shrink-0 text-brand-600" />
            <span>
              <span className="font-medium text-fg">Mándanos una captura por WhatsApp</span>
              <span className="block text-muted">Te decimos qué hacer en ese paso.</span>
            </span>
          </span>
          <Icon name="arrowRight" size={16} className="shrink-0 text-subtle" />
        </a>
      )}
    </Card>
  );
}
