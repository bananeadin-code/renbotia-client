import { useEffect, useRef, useState } from 'react';
import { revealInView } from '../../lib/reveal.js';
import { useSearchParams } from 'react-router-dom';
import { PublicNav, PublicFooter } from '../../components/layout/PublicNav.jsx';
import { Card, Button, Input, Textarea, Select, Alert } from '../../components/ui/index.jsx';
import { Icon } from '../../components/ui/Icon.jsx';
import { Reveal } from '../../components/ui/Reveal.jsx';
import { contactApi } from '../../api/endpoints.js';
import { useForm, v } from '../../lib/useForm.js';
import { useSeo } from '../../lib/seo.js';
import { PAGE_SEO } from '../../content/pages.js';
import { SUPPORT_WA, supportWaLink } from '../../lib/support.js';

const TOPICS = ['Conexión de WhatsApp', 'Ventas y planes', 'Facturación', 'Soporte', 'Otro'];

// Prellenado del tema desde ?motivo= (p. ej. el botón "Pedir ayuda" del asistente
// de conexión llega con motivo=conexion).
const MOTIVO_TO_TOPIC = { conexion: 'Conexión de WhatsApp', ventas: 'Ventas y planes', factura: 'Facturación', soporte: 'Soporte' };

export default function Contact() {
  useSeo({
    ...PAGE_SEO.contacto,
  });

  const [params] = useSearchParams();
  const initialTopic = MOTIVO_TO_TOPIC[params.get('motivo')] || TOPICS[0];

  const f = useForm(
    { name: '', email: '', topic: initialTopic, message: '', website: '' },
    {
      name: v.compose(v.required('Escribe tu nombre'), v.minLen(2, 'Escribe tu nombre')),
      email: v.compose(v.required('Escribe tu correo'), v.email()),
      message: v.compose(v.required('Escribe tu mensaje'), v.minLen(10, 'Cuéntanos un poco más (al menos 10 caracteres)')),
    }
  );
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  // Tras enviar (o si hay error), la pantalla va al resultado.
  const resultRef = useRef(null);
  useEffect(() => {
    if (sent || error) setTimeout(() => revealInView(resultRef.current), 60);
  }, [sent, error]);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    if (!f.validate()) return;
    setSending(true);
    try {
      await contactApi.submit(f.values);
      setSent(true);
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo enviar. Intenta de nuevo en un momento.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <PublicNav />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-16">
        <Reveal>
          <div className="text-center">
            <span className="eyebrow justify-center">Contacto</span>
            <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-fg sm:text-5xl">
              Hablemos
            </h1>
            <p className="mx-auto mt-3 max-w-lg text-muted">
              ¿Dudas sobre planes, conexión de WhatsApp o facturación? Escríbenos y te respondemos
              pronto, normalmente el mismo día hábil.
            </p>
            {SUPPORT_WA && (
              <a
                href={supportWaLink('Hola, tengo una duda sobre RenBotIA.')}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-line bg-surface px-5 text-sm font-semibold text-fg transition hover:bg-surface2"
              >
                <Icon name="whatsapp" size={17} className="text-brand-600" /> ¿Prefieres WhatsApp? Escríbenos
              </a>
            )}
          </div>
        </Reveal>

        <Reveal className="mt-8">
          <div ref={resultRef} />
          {sent ? (
            <Card className="text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-500/10 text-brand-600">
                <Icon name="checkCircle" size={30} />
              </div>
              <h2 className="mt-4 text-xl font-bold text-fg">¡Mensaje enviado!</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted">
                Gracias, {f.values.name.split(' ')[0]}. Recibimos tu mensaje y te responderemos al
                correo que nos dejaste lo antes posible.
              </p>
            </Card>
          ) : (
            <Card>
              <form onSubmit={onSubmit} noValidate className="space-y-4">
                {error && <Alert variant="error">{error}</Alert>}

                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Tu nombre"
                    name="name"
                    value={f.values.name}
                    onChange={f.setField('name')}
                    error={f.errors.name}
                    placeholder="Nombre y apellido"
                    maxLength={80}
                  />
                  <Input
                    label="Tu correo"
                    type="email"
                    name="email"
                    value={f.values.email}
                    onChange={f.setField('email')}
                    error={f.errors.email}
                    placeholder="tucorreo@ejemplo.com"
                    maxLength={120}
                  />
                </div>

                <Select label="Tema" value={f.values.topic} onChange={f.setField('topic')}>
                  {TOPICS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </Select>

                <Textarea
                  label="Mensaje"
                  name="message"
                  value={f.values.message}
                  onChange={f.setField('message')}
                  error={f.errors.message}
                  placeholder="Cuéntanos en qué te podemos ayudar…"
                  rows={5}
                  maxLength={2000}
                />

                {/* Honeypot anti-bots: oculto para personas; los bots lo llenan. */}
                <input
                  type="text"
                  name="website"
                  value={f.values.website}
                  onChange={f.setField('website')}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                />

                <div className="flex items-center justify-between gap-3 pt-1">
                  <p className="text-xs text-subtle">Te responderemos a tu correo.</p>
                  <Button type="submit" disabled={sending}>
                    {sending ? 'Enviando…' : 'Enviar mensaje'}
                    {!sending && <Icon name="send" size={16} />}
                  </Button>
                </div>
              </form>
            </Card>
          )}
        </Reveal>

        <p className="mt-6 text-center text-sm text-subtle">
          También puedes escribirnos a{' '}
          <a href="mailto:servicios@renbotia.com" className="font-medium text-brand-600 hover:underline">
            servicios@renbotia.com
          </a>
        </p>
      </main>
      <PublicFooter />
    </div>
  );
}
