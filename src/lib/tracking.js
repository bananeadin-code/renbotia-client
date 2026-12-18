/**
 * Medición de campañas: Píxel de Meta + Google Tag Manager, con consentimiento.
 *
 * - Antes de decidir, todo arranca en "denegado": no se carga ninguna etiqueta
 *   de publicidad ni cookie de medición.
 * - Si la persona acepta, se cargan el Píxel de Meta (META_PIXEL_ID) y GTM
 *   (VITE_GTM_ID). Si después rechaza, el Píxel deja de mandar datos.
 * - El Píxel se maneja AQUÍ, no dentro de GTM: así cada evento lleva el mismo
 *   event_id que el servidor manda a la API de Conversiones y Meta cuenta una
 *   sola conversión. En GTM NO debe haber etiquetas del Píxel de Meta (se
 *   duplicarían); GTM queda para Google Ads y GA4.
 * - Sin scripts en línea (la CSP no los permite): el cargador del Píxel es este
 *   módulo y solo descarga fbevents.js de connect.facebook.net.
 *
 * Eventos (dataLayer, para Google en GTM) → evento del Píxel de Meta:
 *  - sign_up_free           → CompleteRegistration (en /gracias-prueba-gratis).
 *  - subscription_purchase  → Purchase, con value, currency (MXN) y
 *                             transaction_id (en /gracias-suscripcion).
 *  - purchase               → Purchase (compra de créditos extra).
 *  - channel_connected      → ChannelConnected (personalizado; conectó un canal).
 * Más PageView en cada cambio de página (la app no recarga al navegar).
 */
import { getConsent, onConsentChange } from './consent.js';

const GTM_ID = import.meta.env.VITE_GTM_ID || '';
// Identificador del Píxel (es público: aparece en el código de cualquier sitio que lo usa).
const META_PIXEL_ID = String(import.meta.env.VITE_META_PIXEL_ID || '1659614902032027').replace(/\D/g, '');

let gtmLoaded = false;
let pixelLoaded = false;
let lastPagePath = null;

function dl() {
  window.dataLayer = window.dataLayer || [];
  return window.dataLayer;
}
// Mismo formato que gtag(): consent/config se pasan como `arguments`.
function gtag() {
  // eslint-disable-next-line prefer-rest-params
  dl().push(arguments);
}

function applyConsent(c, mode) {
  const v = c?.ads ? 'granted' : 'denied';
  gtag('consent', mode, {
    ad_storage: v,
    ad_user_data: v,
    ad_personalization: v,
    analytics_storage: v,
  });
}

function loadGtm() {
  if (gtmLoaded || !GTM_ID || !/^GTM-[A-Z0-9]+$/.test(GTM_ID)) return;
  gtmLoaded = true;
  dl().push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  document.head.appendChild(s);
}

/* ── Píxel de Meta ─────────────────────────────────────────────────────────── */

const consentGranted = () => Boolean(getConsent()?.ads);

/** Cola de fbq (lo mismo que hace el código base de Meta, sin script en línea). */
function ensureFbqStub() {
  if (window.fbq) return window.fbq;
  const n = function fbq(...args) {
    if (n.callMethod) n.callMethod(...args);
    else n.queue.push(args);
  };
  n.push = n;
  n.loaded = true;
  n.version = '2.0';
  n.queue = [];
  window.fbq = n;
  if (!window._fbq) window._fbq = n;
  return n;
}

function loadPixel() {
  if (!META_PIXEL_ID) return;
  if (pixelLoaded) {
    window.fbq?.('consent', 'grant');
    return;
  }
  pixelLoaded = true;
  const fbq = ensureFbqStub();
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.appendChild(s);
  fbq('init', META_PIXEL_ID);
  trackPageView(window.location.pathname, true);
}

/** Llamar una vez al iniciar la app. */
export function initTracking() {
  // El chat embebido (/w/…) vive dentro del sitio de un cliente: ahí no se mide
  // nada de RenBotIA (serían los visitantes del cliente, no los nuestros).
  if (window.location.pathname.startsWith('/w/')) return;
  const c = getConsent();
  applyConsent(c, 'default');
  if (c?.ads) {
    loadGtm();
    loadPixel();
  }
  onConsentChange((next) => {
    applyConsent(next, 'update');
    if (next?.ads) {
      loadGtm();
      loadPixel();
    } else if (pixelLoaded) {
      window.fbq?.('consent', 'revoke');
    }
  });
}

/**
 * PageView del Píxel en cada página (lo llama la app al cambiar de ruta).
 * No repite si la ruta no cambió.
 */
export function trackPageView(path, force = false) {
  if (!pixelLoaded || !consentGranted()) return;
  if (!force && path === lastPagePath) return;
  lastPagePath = path;
  window.fbq?.('track', 'PageView');
}

/** Traduce un evento del dataLayer a su evento del Píxel. */
function sendToPixel(event, p) {
  if (!pixelLoaded || !consentGranted() || !window.fbq) return;
  const opts = p.event_id ? { eventID: p.event_id } : undefined;
  const ids = (p.items || []).map((i) => i.item_id).filter(Boolean);
  const purchase = {
    value: Number(p.value) || 0,
    currency: p.currency || 'MXN',
    ...(ids.length ? { content_ids: ids, content_type: 'product' } : {}),
  };
  if (event === 'sign_up_free') window.fbq('track', 'CompleteRegistration', { status: true }, opts);
  else if (event === 'subscription_purchase' || event === 'purchase') window.fbq('track', 'Purchase', purchase, opts);
  else if (event === 'channel_connected') window.fbq('trackCustom', 'ChannelConnected', { channel: p.channel }, opts);
}

/** Envía un evento de conversión (solo llega a Meta/Google si hubo consentimiento). */
export function track(event, params = {}) {
  try {
    dl().push({ event, ...params });
  } catch {
    /* sin efecto */
  }
  try {
    sendToPixel(event, params);
  } catch {
    /* sin efecto */
  }
}

/** Conectó un canal real (mismo event_id que la API de Conversiones del servidor). */
export function trackChannelConnected(channel, businessId) {
  if (!businessId) return;
  track('channel_connected', { channel, event_id: `ch_${channel}_${businessId}` });
}
