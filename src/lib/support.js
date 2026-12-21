/**
 * WhatsApp de ayuda de RenBotIA (lo atiende el propio bot y pasa a una persona
 * cuando hace falta). Es público; se puede cambiar con la variable de GitHub
 * VITE_SUPPORT_WHATSAPP. Solo dígitos, con lada de país (52).
 */
export const SUPPORT_WA = String(import.meta.env.VITE_SUPPORT_WHATSAPP || '526181021527').replace(/\D/g, '');

/** Enlace a ese WhatsApp con un mensaje ya escrito. */
export const supportWaLink = (text) => `https://wa.me/${SUPPORT_WA}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
