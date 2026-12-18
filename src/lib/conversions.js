/**
 * Conversiones que se disparan en las páginas de agradecimiento.
 *
 * Al crear la cuenta o pagar un plan, el evento NO se manda en ese momento: se
 * deja pendiente (sessionStorage) y la página de gracias lo manda al cargar.
 * Así GTM lo ve en /gracias-prueba-gratis o /gracias-suscripcion, como pide
 * Marketing, y se manda UNA sola vez aunque la persona recargue la página.
 *
 * El event_id es el mismo que el servidor manda a la API de Conversiones de
 * Meta (reg_<usuario>, pay_<pago>): Meta cuenta una sola conversión.
 */
import { track } from './tracking.js';

const PENDING = 'renbotia:conv:';
const FIRED = 'renbotia:conv-fired:';

const store = () => {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
};

function read(kind) {
  try {
    return JSON.parse(store()?.getItem(PENDING + kind) || 'null');
  } catch {
    return null;
  }
}

function wasFired(conv) {
  const id = conv?.params?.event_id;
  try {
    return Boolean(id && store()?.getItem(FIRED + id));
  } catch {
    return false;
  }
}

/**
 * Deja una conversión lista para su página de gracias.
 * @param {'signup'|'subscription'} kind
 * @param {{ event: string, params: object, info?: object }} conv
 */
export function queueConversion(kind, conv) {
  try {
    store().setItem(PENDING + kind, JSON.stringify(conv));
  } catch {
    // Sin almacenamiento: se manda ya, para no perder la conversión.
    track(conv.event, conv.params);
  }
}

/**
 * La conversión de este tipo guardada en esta pestaña (mandada o no), sin
 * mandarla. null si en esta sesión no hubo registro / pago de plan.
 */
export function peekConversion(kind) {
  const conv = read(kind);
  return conv?.event ? conv : null;
}

/** ¿Hay una conversión de este tipo que todavía no se mandó? */
export function hasPendingConversion(kind) {
  const conv = read(kind);
  return Boolean(conv?.event) && !wasFired(conv);
}

/**
 * Manda la conversión (una sola vez por event_id) y la devuelve para mostrar
 * sus datos en la página (plan, monto). Si ya se mandó (recarga), solo la
 * devuelve. null si no hay ninguna en esta sesión.
 */
export function fireConversion(kind) {
  const conv = read(kind);
  if (!conv?.event) return null;
  if (!wasFired(conv)) {
    const id = conv.params?.event_id;
    try {
      if (id) store().setItem(FIRED + id, '1');
    } catch {
      /* sin efecto */
    }
    track(conv.event, conv.params);
  }
  return conv;
}

/**
 * A dónde ir después de entrar: si acaba de crear su cuenta, primero a la
 * página de gracias; si no, a `fallback`.
 */
export function pathAfterAuth(fallback) {
  return hasPendingConversion('signup') ? '/gracias-prueba-gratis' : fallback;
}
