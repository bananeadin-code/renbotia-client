import { useCallback, useEffect, useMemo, useState } from 'react';
import { prospectsApi } from '../../api/endpoints.js';
import { useAuthStore } from '../../store/authStore.js';
import { toast } from '../../store/toastStore.js';
import { Alert, Badge, Button, Card, Input, Select, Spinner, Textarea } from '../../components/ui/index.jsx';
import { Modal } from '../../components/ui/Modal.jsx';
import { Icon } from '../../components/ui/Icon.jsx';

/**
 * Prospección directa: por cada negocio se arma un bot de demostración con su
 * información pública y se le manda el enlace (/demo/:slug) por WhatsApp o
 * Instagram. Aquí se ve si lo abrió, si le escribió y el seguimiento.
 */

const STATUS = {
  nuevo: { label: 'Por enviar', color: 'slate' },
  enviado: { label: 'Enviado', color: 'amber' },
  respondio: { label: 'Respondió', color: 'green' },
  llamada: { label: 'Llamada', color: 'green' },
  ganado: { label: 'Ganado', color: 'green' },
  perdido: { label: 'Perdido', color: 'red' },
};

// Cuánto tardó el negocio en contestar una pregunta por WhatsApp (gancho del mensaje).
const NO_REPLY = 20160;
const RESPONSE = [
  ['', 'No lo medí'],
  ['10', 'Menos de 15 minutos'],
  ['60', 'Como 1 hora'],
  ['180', 'Unas 3 horas'],
  ['480', 'Medio día'],
  ['1440', 'Hasta el día siguiente'],
  ['2880', 'Dos días o más'],
  [String(NO_REPLY), 'No contestaron'],
];
const responseLabel = (m) => {
  if (m == null) return '';
  if (m >= NO_REPLY) return 'no contestaron';
  if (m < 15) return 'menos de 15 min';
  if (m < 120) return '1 hora';
  if (m < 360) return '3 horas';
  if (m < 1440) return 'medio día';
  if (m < 2880) return 'un día';
  return 'dos días o más';
};
// Gancho del primer mensaje. Lo que aprendimos al prospectar: decirle a un dueño
// que "tardó" o que "pierde clientes" se siente como regaño y responde a la
// defensiva. El tiempo de respuesta se menciona como algo comprensible, nunca
// como culpa; y a quien contesta rápido se le reconoce.
const responsePhrase = (m) => {
  if (m == null) return '';
  if (m < 60) return 'Vi que contestan rápido por WhatsApp, y eso casi nadie lo logra. ';
  if (m >= NO_REPLY) return 'Le escribí para preguntar por sus servicios y entiendo que no siempre da tiempo de contestar todo. ';
  return 'Le escribí para preguntar por sus servicios y me di cuenta de lo difícil que es contestar a todos a tiempo, sobre todo fuera de horario. ';
};

// v2: las plantillas guardadas antes usaban el tono de regaño; se ignoran.
const TPL_KEY = 'rb_prospect_tpl_v2';
const DEFAULT_TPL =
  'Hola{contacto}, soy {yo} de RenBotIA. {gancho}Le preparé a {negocio} un asistente de WhatsApp que responde al instante con su información, aunque sea de noche o en fin de semana. Pruébelo como si fuera un cliente:\n{enlace}\n\nSi le sirve, se lo dejo funcionando en una llamada de 15 minutos.';

// Seguimiento (una sola vez, a los 3 días): corto, sin presión, según si abrió la demo.
function followUpText(p, first) {
  const hi = `Hola${p.contactName ? ` ${p.contactName}` : ''}, soy ${first} de RenBotIA.`;
  if (p.demo?.views > 0) {
    return `${hi} ¿Pudo probar el asistente que le preparé a ${p.name}? Si algún dato no está bien, se lo ajusto en un momento.`;
  }
  return `${hi} Le comparto de nuevo el asistente que le preparé a ${p.name}, por si se perdió el mensaje:\n${demoUrl(p.demo.slug)}\n\nSi no le interesa, no se preocupe; no le vuelvo a escribir.`;
}
const readTpl = () => {
  try {
    return localStorage.getItem(TPL_KEY) || DEFAULT_TPL;
  } catch {
    return DEFAULT_TPL;
  }
};

const demoUrl = (slug) => `${window.location.origin}/demo/${slug}`;
const waNumber = (phone) => {
  const d = String(phone || '').replace(/\D/g, '');
  return d.length === 10 ? `52${d}` : d.length >= 11 ? d : '';
};
const ymd = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }) : '');
function ago(d) {
  if (!d) return '';
  const min = Math.round((Date.now() - new Date(d)) / 6e4);
  if (min < 60) return `hace ${Math.max(1, min)} min`;
  if (min < 1440) return `hace ${Math.round(min / 60)} h`;
  const days = Math.round(min / 1440);
  return `hace ${days} día${days === 1 ? '' : 's'}`;
}
const dueToday = (p) => p.followUpAt && !['ganado', 'perdido'].includes(p.status) && new Date(p.followUpAt) <= new Date(new Date().setHours(23, 59, 59, 999));

// Dentro de una ventana los avisos flotantes se retienen hasta cerrarla: por eso
// el resultado se muestra en la misma ventana (say).
async function copy(text, what, say) {
  try {
    await navigator.clipboard.writeText(text);
    say({ variant: 'success', text: `${what} copiado.` });
  } catch {
    say({ variant: 'error', text: 'No se pudo copiar. Selecciónalo y cópialo a mano.' });
  }
}

const errMsg = (err, fallback) => err.response?.data?.details?.[0]?.message || err.response?.data?.message || fallback;

export default function Prospeccion() {
  const [data, setData] = useState(null);
  const [filters, setFilters] = useState({ status: '', q: '', today: false });
  const [creating, setCreating] = useState(false);
  const [openId, setOpenId] = useState(null);

  const load = useCallback(async () => {
    try {
      setData(await prospectsApi.list({ ...(filters.status ? { status: filters.status } : {}), ...(filters.q ? { q: filters.q } : {}) }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'No se pudo cargar la prospección.');
      setData({ prospects: [], stats: {} });
    }
  }, [filters.status, filters.q]);

  useEffect(() => {
    const t = setTimeout(load, filters.q ? 300 : 0);
    return () => clearTimeout(t);
  }, [load, filters.q]);

  const upsert = (p) =>
    setData((d) => ({ ...d, prospects: d.prospects.some((x) => x.id === p.id) ? d.prospects.map((x) => (x.id === p.id ? p : x)) : [p, ...d.prospects] }));

  const today = useMemo(() => (data?.prospects || []).filter(dueToday), [data]);
  const rows = filters.today ? today : data?.prospects || [];
  const open = (data?.prospects || []).find((p) => p.id === openId) || null;

  if (!data) {
    return (
      <div className="flex justify-center py-16">
        <Spinner className="text-brand-600" />
      </div>
    );
  }
  const s = data.stats || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-fg">Prospección</h1>
          <p className="mt-1 text-sm text-muted">Arma la demo de un negocio con su información y mándale el enlace.</p>
        </div>
        <Button onClick={() => setCreating(true)}>
          <Icon name="bot" size={16} className="mr-1.5" /> Nuevo prospecto
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {[
          ['Prospectos', s.total],
          ['Enviados', s.sent],
          ['Abrieron la demo', s.viewed],
          ['Le escribieron', s.chatted],
          ['Respondieron', s.replied],
          ['Llamadas', s.calls],
          ['Se registraron', s.signups],
          ['Ganados', s.won],
        ].map(([label, n]) => (
          <Card key={label} className="p-3">
            <div className="text-xs text-muted">{label}</div>
            <div className="mt-1 text-2xl font-bold tabular text-fg">{n ?? 0}</div>
          </Card>
        ))}
      </div>

      <Card className="grid gap-3 sm:grid-cols-[1fr_14rem_auto] sm:items-end">
        <Input label="Buscar" placeholder="Negocio, contacto, teléfono, nicho o ciudad" value={filters.q} onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))} />
        <Select label="Estado" value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}>
          <option value="">Todos</option>
          {Object.entries(STATUS).map(([k, v]) => (
            <option key={k} value={k}>
              {v.label}
            </option>
          ))}
        </Select>
        <button
          type="button"
          onClick={() => setFilters((f) => ({ ...f, today: !f.today }))}
          aria-pressed={filters.today}
          className={`min-h-[42px] rounded-[10px] border px-4 text-sm font-medium transition ${filters.today ? 'border-brand-500 bg-brand-500/10 text-fg' : 'border-line text-muted hover:text-fg'}`}
        >
          Seguimiento para hoy ({today.length})
        </button>
      </Card>

      {!rows.length ? (
        <Card className="py-12 text-center text-sm text-muted">
          {data.prospects.length ? 'No hay prospectos con estos filtros.' : 'Aún no tienes prospectos. Empieza con 5 negocios de un mismo giro.'}
        </Card>
      ) : (
        <div className="space-y-2">
          {rows.map((p) => (
            <Card key={p.id} className="grid gap-3 p-4 md:grid-cols-[1.3fr_1.5fr_11rem_auto] md:items-center">
              <div className="min-w-0">
                <div className="truncate font-semibold text-fg">{p.name}</div>
                <div className="truncate text-sm text-muted">
                  {[p.contactName, p.phone || (p.instagram && `@${p.instagram.replace(/^@/, '')}`)].filter(Boolean).join(' · ') || 'Sin contacto'}
                </div>
                <div className="mt-1 text-xs text-subtle">{[p.niche, p.city, p.responseMinutes != null && `tardó ${responseLabel(p.responseMinutes)}`].filter(Boolean).join(' · ')}</div>
              </div>
              <Activity p={p} />
              <div>
                <Badge color={STATUS[p.status].color}>{STATUS[p.status].label}</Badge>
                {p.signups.length > 0 && <span className="ml-1.5 text-xs font-semibold text-brand-700 dark:text-brand-300">se registró</span>}
                {p.followUpAt && !['ganado', 'perdido'].includes(p.status) && (
                  <div className={`mt-1 text-xs ${dueToday(p) ? 'font-semibold text-amber-700 dark:text-amber-300' : 'text-muted'}`}>
                    <Icon name="calendar" size={12} className="mr-1 inline" />
                    Seguimiento {fmtDate(p.followUpAt)}
                  </div>
                )}
              </div>
              <div className="flex gap-2 md:justify-end">
                <Button size="sm" variant="secondary" onClick={() => setOpenId(p.id)}>
                  Abrir
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <CreateProspect
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={(p) => {
          setCreating(false);
          upsert(p);
          setOpenId(p.id);
          load();
        }}
      />
      <ProspectDetail
        prospect={open}
        onClose={() => setOpenId(null)}
        onSaved={(p) => {
          upsert(p);
          load();
        }}
        onDeleted={() => {
          setOpenId(null);
          load();
        }}
      />
    </div>
  );
}

/** Qué hizo el prospecto con su demo. */
function Activity({ p }) {
  const d = p.demo;
  if (!d.views) {
    return <div className="text-sm text-muted">{p.sentAt ? `Aún no abre la demo (enviada ${ago(p.sentAt)})` : 'Demo lista, falta enviarla'}</div>;
  }
  return (
    <div className="text-sm">
      <div className="font-medium text-fg">
        <Icon name="eye" size={14} className="mr-1 inline text-brand-600" />
        Abrió la demo {d.views} {d.views === 1 ? 'vez' : 'veces'} · {ago(d.lastViewedAt)}
      </div>
      <div className="text-muted">
        {d.messages ? `Le escribió ${d.messages} mensaje${d.messages === 1 ? '' : 's'}` : 'No le escribió'}
        {d.signups ? ' · tocó “Activarlo”' : ''}
      </div>
    </div>
  );
}

/* ── Alta ───────────────────────────────────────────────────────────────── */

const EMPTY = { website: '', description: '', name: '', contactName: '', phone: '', instagram: '', niche: '', city: '', responseMinutes: '' };

function CreateProspect({ open, onClose, onCreated }) {
  const [f, setF] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!open) return;
    setError('');
    setF((prev) => ({ ...EMPTY, niche: prev.niche, city: prev.city })); // mismo nicho y ciudad que el anterior
  }, [open]);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const body = Object.fromEntries(Object.entries(f).filter(([k, v]) => v !== '' && k !== 'responseMinutes'));
      if (f.responseMinutes !== '') body.responseMinutes = Number(f.responseMinutes);
      const d = await prospectsApi.create(body);
      onCreated(d.prospect);
    } catch (err) {
      setError(errMsg(err, 'No se pudo crear la demo.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Nuevo prospecto" size="lg">
      <form onSubmit={submit} className="space-y-4">
        {error && <Alert variant="error">{error}</Alert>}
        <p className="text-sm text-muted">
          Con su sitio o con lo que tenga en Google Maps o Instagram (horario, servicios, precios) armamos su asistente de demostración en unos segundos.
        </p>
        <Input label="Sitio web (si tiene)" placeholder="clinicasonrisa.mx" value={f.website} onChange={set('website')} />
        <Textarea
          label="Información del negocio"
          rows={5}
          placeholder="Pega aquí lo que encuentres: qué ofrece, horario, dirección, precios, preguntas frecuentes…"
          value={f.description}
          onChange={set('description')}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Input label="Nombre del negocio" placeholder="Se detecta solo si lo dejas vacío" value={f.name} onChange={set('name')} />
          <Input label="Nombre del contacto" placeholder="Dra. López" value={f.contactName} onChange={set('contactName')} />
          <Input label="WhatsApp" placeholder="618 123 4567" value={f.phone} onChange={set('phone')} />
          <Input label="Instagram" placeholder="@clinicasonrisa" value={f.instagram} onChange={set('instagram')} />
          <Input label="Nicho" placeholder="Dentistas" value={f.niche} onChange={set('niche')} />
          <Input label="Ciudad" placeholder="Durango" value={f.city} onChange={set('city')} />
        </div>
        <Select label="¿Cuánto tardaron en contestarte por WhatsApp?" value={f.responseMinutes} onChange={set('responseMinutes')}>
          {RESPONSE.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </Select>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={busy}>
            {busy ? 'Armando la demo…' : 'Armar demo'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

/* ── Detalle ────────────────────────────────────────────────────────────── */

function ProspectDetail({ prospect: p, onClose, onSaved, onDeleted }) {
  const me = useAuthStore((s) => s.user);
  const [tab, setTab] = useState('enviar');
  const [tpl, setTpl] = useState(readTpl);
  const [msg, setMsg] = useState('');
  const [info, setInfo] = useState(null);
  const [bot, setBot] = useState(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState(null); // { variant, text }: avisos dentro de la ventana
  const [kind, setKind] = useState('primer'); // primer mensaje | seguimiento

  const id = p?.id;
  useEffect(() => {
    if (!p) return;
    setTab('enviar');
    setNote('');
    setFlash(null);
    setKind(p.sentAt ? 'seguimiento' : 'primer');
    setInfo({
      name: p.name,
      contactName: p.contactName,
      phone: p.phone,
      instagram: p.instagram,
      niche: p.niche,
      city: p.city,
      responseMinutes: p.responseMinutes == null ? '' : String(RESPONSE.find(([v]) => v && Number(v) >= p.responseMinutes)?.[0] ?? NO_REPLY),
      status: p.status,
      lostReason: p.lostReason,
      followUpAt: p.followUpAt ? ymd(new Date(p.followUpAt)) : '',
    });
    setBot({
      botName: p.demo.botName,
      sector: p.demo.sector,
      summary: p.demo.summary,
      hours: p.demo.hours,
      location: p.demo.location,
      basePricing: p.demo.basePricing,
      services: (p.demo.services || []).join('\n'),
      faqs: p.demo.faqs?.length ? p.demo.faqs : [{ question: '', answer: '' }],
    });
    // Solo al abrir otro prospecto (no al refrescar el mismo).
  }, [id]);

  useEffect(() => {
    if (!p) return;
    const first = (me?.name || '').trim().split(/\s+/)[0] || 'el equipo';
    if (kind === 'seguimiento') {
      setMsg(followUpText(p, first));
      return;
    }
    setMsg(
      tpl
        .replaceAll('{contacto}', p.contactName ? ` ${p.contactName}` : '')
        .replaceAll('{yo}', first)
        .replaceAll('{gancho}', responsePhrase(p.responseMinutes))
        .replaceAll('{negocio}', p.name)
        .replaceAll('{enlace}', demoUrl(p.demo.slug))
    );
  }, [id, kind, tpl, p?.contactName, p?.responseMinutes, p?.name, p?.demo?.views, me?.name]);

  if (!p || !info || !bot) return null;
  const wa = waNumber(p.phone);
  const url = demoUrl(p.demo.slug);

  async function patch(body, ok) {
    setBusy(true);
    try {
      const d = await prospectsApi.update(p.id, body);
      onSaved(d.prospect);
      if (ok) setFlash({ variant: 'success', text: ok });
      return d.prospect;
    } catch (err) {
      setFlash({ variant: 'error', text: errMsg(err, 'No se pudo guardar.') });
      return null;
    } finally {
      setBusy(false);
    }
  }

  const markSent = () => patch({ markSent: true }, p.sentAt ? null : 'Marcado como enviado. Seguimiento en 3 días.');
  // Tras el seguimiento, una última revisión en 4 días; si no contesta, se deja ir.
  const markFollowUp = () =>
    patch({ followUpAt: new Date(Date.now() + 4 * 864e5).toISOString() }, 'Seguimiento enviado. Última revisión en 4 días: si no contesta, márcalo como perdido.');
  const onSend = kind === 'seguimiento' ? markFollowUp : markSent;

  function saveTpl() {
    // Se guarda el mensaje actual como plantilla, devolviendo los datos de este prospecto a variables.
    const first = (me?.name || '').trim().split(/\s+/)[0] || 'el equipo';
    let t = msg.replaceAll(url, '{enlace}');
    if (p.name) t = t.replaceAll(p.name, '{negocio}');
    const hook = responsePhrase(p.responseMinutes);
    if (hook) t = t.replace(hook, '{gancho}');
    if (p.contactName) t = t.replace(` ${p.contactName}`, '{contacto}');
    t = t.replace(first, '{yo}');
    try {
      localStorage.setItem(TPL_KEY, t);
    } catch {
      /* sin almacenamiento */
    }
    setTpl(t);
    setFlash({ variant: 'success', text: 'Plantilla guardada para los siguientes prospectos.' });
  }

  async function saveInfo() {
    const { responseMinutes, followUpAt, ...rest } = info;
    await patch(
      {
        ...rest,
        responseMinutes: responseMinutes === '' ? null : Number(responseMinutes),
        followUpAt: followUpAt ? new Date(`${followUpAt}T10:00:00`).toISOString() : null,
      },
      'Seguimiento guardado.'
    );
  }

  async function saveBot() {
    await patch(
      {
        demo: {
          ...bot,
          services: bot.services.split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 12),
          faqs: bot.faqs.map((f) => ({ question: f.question.trim(), answer: f.answer.trim() })).filter((f) => f.question && f.answer),
        },
      },
      'Bot de la demo actualizado.'
    );
  }

  async function addNote() {
    if (!note.trim()) return;
    setBusy(true);
    try {
      const d = await prospectsApi.addNote(p.id, note.trim());
      onSaved({ ...p, notes: d.notes });
      setNote('');
    } catch (err) {
      setFlash({ variant: 'error', text: errMsg(err, 'No se pudo guardar la nota.') });
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm(`¿Borrar a ${p.name}? Su enlace de demo deja de funcionar.`)) return;
    try {
      await prospectsApi.remove(p.id);
      toast.success('Prospecto borrado.');
      onDeleted();
    } catch (err) {
      setFlash({ variant: 'error', text: errMsg(err, 'No se pudo borrar.') });
    }
  }

  const setI = (k) => (e) => setInfo((x) => ({ ...x, [k]: e.target.value }));
  const setB = (k) => (e) => setBot((x) => ({ ...x, [k]: e.target.value }));
  const setFaq = (i, k) => (e) => setBot((x) => ({ ...x, faqs: x.faqs.map((f, j) => (j === i ? { ...f, [k]: e.target.value } : f)) }));

  return (
    <Modal open onClose={onClose} title={p.name} size="lg">
      <div className="space-y-5">
        {flash && <Alert variant={flash.variant}>{flash.text}</Alert>}
        <div className="rounded-xl border border-line bg-surface2/60 p-3">
          <div className="text-xs font-medium text-muted">Enlace de su demo</div>
          <div className="mt-1 break-all text-sm font-medium text-fg">{url}</div>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => copy(url, 'Enlace', setFlash)}>
              <Icon name="copy" size={14} className="mr-1.5" /> Copiar enlace
            </Button>
            <a
              href={`${url}?preview=1`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-line px-3 text-sm font-medium text-fg hover:bg-surface2"
            >
              <Icon name="eye" size={14} /> Probar demo
            </a>
          </div>
          <div className="mt-2 text-xs text-muted">
            <Activity p={p} />
            {p.signups.map((u) => (
              <div key={u.id} className="mt-1 font-medium text-brand-700 dark:text-brand-300">
                Se registró: {u.name} · {u.email} · {fmtDate(u.createdAt)}
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-1 border-b border-line text-sm" role="tablist">
          {[
            ['enviar', 'Mensaje'],
            ['seguimiento', 'Seguimiento'],
            ['bot', 'Bot de la demo'],
          ].map(([k, label]) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={tab === k}
              onClick={() => setTab(k)}
              className={`-mb-px border-b-2 px-3 py-2 font-medium transition ${tab === k ? 'border-brand-600 text-fg' : 'border-transparent text-muted hover:text-fg'}`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'enviar' && (
          <div className="space-y-3">
            <div className="flex rounded-lg border border-line p-0.5 text-sm" role="radiogroup" aria-label="Tipo de mensaje">
              {[
                ['primer', 'Primer mensaje'],
                ['seguimiento', 'Seguimiento'],
              ].map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={kind === k}
                  onClick={() => setKind(k)}
                  className={`min-h-[34px] flex-1 rounded-md px-3 font-medium transition ${kind === k ? 'bg-fg text-canvas' : 'text-muted hover:text-fg'}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <Textarea label="Mensaje" rows={8} value={msg} onChange={(e) => setMsg(e.target.value)} />
            <p className="text-xs text-muted">
              {kind === 'seguimiento'
                ? p.demo?.views
                  ? 'Abrió la demo: pregúntale si la pudo probar. Un solo seguimiento; si no contesta, déjalo ir.'
                  : 'No ha abierto la demo: reenvíala una vez, sin presión. Si no contesta, déjalo ir.'
                : 'Habla del beneficio para su negocio. Nunca le digas que tardó o que pierde clientes: se siente como regaño.'}
            </p>
            <div className="flex flex-wrap gap-2">
              {wa ? (
                <a
                  href={`https://wa.me/${wa}?text=${encodeURIComponent(msg)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onSend}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-brand-700 px-4 text-sm font-semibold text-white hover:bg-brand-800"
                >
                  <Icon name="whatsapp" size={16} /> Abrir en WhatsApp
                </a>
              ) : (
                <span className="self-center text-xs text-muted">Agrega su WhatsApp en Seguimiento para abrir el chat directo.</span>
              )}
              <Button size="sm" variant="secondary" onClick={() => copy(msg, 'Mensaje', setFlash)}>
                <Icon name="copy" size={14} className="mr-1.5" /> Copiar mensaje
              </Button>
              {p.instagram && (
                <a
                  href={`https://instagram.com/${p.instagram.replace(/^@/, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-line px-3 text-sm font-medium text-fg hover:bg-surface2"
                >
                  <Icon name="instagram" size={15} /> Abrir Instagram
                </a>
              )}
              {(kind === 'seguimiento' || !p.sentAt) && (
                <Button size="sm" variant="secondary" onClick={onSend} disabled={busy}>
                  Ya lo envié
                </Button>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
              <span>
                {kind === 'seguimiento'
                  ? 'Al abrir WhatsApp se agenda una última revisión en 4 días.'
                  : 'Al abrir WhatsApp se marca como enviado y se agenda el seguimiento en 3 días.'}
              </span>
              {kind === 'primer' && (
                <button type="button" onClick={saveTpl} className="font-medium text-brand-700 underline underline-offset-2 dark:text-brand-300">
                  Usar este texto como plantilla
                </button>
              )}
            </div>
          </div>
        )}

        {tab === 'seguimiento' && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <Select label="Estado" value={info.status} onChange={setI('status')}>
                {Object.entries(STATUS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </Select>
              <Input label="Próximo seguimiento" type="date" value={info.followUpAt} onChange={setI('followUpAt')} />
              <Input label="Motivo si se perdió" value={info.lostReason} onChange={setI('lostReason')} placeholder="Precio, ya tiene algo…" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input label="Negocio" value={info.name} onChange={setI('name')} />
              <Input label="Contacto" value={info.contactName} onChange={setI('contactName')} />
              <Input label="WhatsApp" value={info.phone} onChange={setI('phone')} placeholder="618 123 4567" />
              <Input label="Instagram" value={info.instagram} onChange={setI('instagram')} />
              <Input label="Nicho" value={info.niche} onChange={setI('niche')} />
              <Input label="Ciudad" value={info.city} onChange={setI('city')} />
            </div>
            <Select label="¿Cuánto tardaron en contestarte?" value={info.responseMinutes} onChange={setI('responseMinutes')}>
              {RESPONSE.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </Select>
            {info.status === 'perdido' && <p className="text-xs text-amber-700 dark:text-amber-300">Al marcarlo como perdido, su enlace de demo deja de funcionar.</p>}
            <div className="flex justify-end">
              <Button size="sm" onClick={saveInfo} disabled={busy}>
                Guardar
              </Button>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-fg">Notas</h3>
              <div className="mt-2 flex gap-2">
                <Input aria-label="Nueva nota" placeholder="Qué te dijo, qué le interesa…" value={note} onChange={(e) => setNote(e.target.value)} />
                <Button size="sm" onClick={addNote} disabled={busy || !note.trim()}>
                  Agregar
                </Button>
              </div>
              <ul className="mt-3 space-y-2">
                {[...(p.notes || [])].reverse().map((n, i) => (
                  <li key={i} className="rounded-lg border border-line p-2.5 text-sm">
                    <div className="whitespace-pre-wrap text-fg">{n.text}</div>
                    <div className="mt-1 text-xs text-subtle">
                      {n.byName ? `${n.byName} · ` : ''}
                      {fmtDate(n.at)}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {tab === 'bot' && (
          <div className="space-y-3">
            <p className="text-sm text-muted">Revisa que no tenga datos equivocados antes de mandarla. Los cambios se ven al momento en el enlace.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input label="Nombre del asistente" value={bot.botName} onChange={setB('botName')} />
              <Input label="Giro" value={bot.sector} onChange={setB('sector')} />
              <Input label="Horario" value={bot.hours} onChange={setB('hours')} />
              <Input label="Ubicación" value={bot.location} onChange={setB('location')} />
            </div>
            <Textarea label="Qué ofrece" rows={3} value={bot.summary} onChange={setB('summary')} />
            <Input label="Precios" value={bot.basePricing} onChange={setB('basePricing')} placeholder="Limpieza desde $600" />
            <Textarea label="Servicios (uno por línea)" rows={4} value={bot.services} onChange={setB('services')} />
            <div>
              <div className="text-sm font-medium text-fg">Preguntas frecuentes</div>
              <div className="mt-2 space-y-2">
                {bot.faqs.map((f, i) => (
                  <div key={i} className="grid gap-2 rounded-lg border border-line p-2.5 sm:grid-cols-[1fr_1.4fr_auto] sm:items-start">
                    <Input aria-label="Pregunta" placeholder="Pregunta" value={f.question} onChange={setFaq(i, 'question')} />
                    <Textarea aria-label="Respuesta" placeholder="Respuesta" rows={2} value={f.answer} onChange={setFaq(i, 'answer')} />
                    <button
                      type="button"
                      aria-label="Quitar pregunta"
                      onClick={() => setBot((x) => ({ ...x, faqs: x.faqs.filter((_, j) => j !== i) }))}
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-muted hover:bg-surface2 hover:text-fg"
                    >
                      <Icon name="trash" size={16} />
                    </button>
                  </div>
                ))}
              </div>
              {bot.faqs.length < 8 && (
                <button
                  type="button"
                  onClick={() => setBot((x) => ({ ...x, faqs: [...x.faqs, { question: '', answer: '' }] }))}
                  className="mt-2 text-sm font-medium text-brand-700 hover:underline dark:text-brand-300"
                >
                  + Agregar pregunta
                </button>
              )}
            </div>
            <div className="flex justify-end">
              <Button size="sm" onClick={saveBot} disabled={busy}>
                Guardar bot
              </Button>
            </div>
          </div>
        )}

        <div className="border-t border-line pt-4">
          <button type="button" onClick={remove} className="text-sm font-medium text-red-700 hover:underline dark:text-red-300">
            Borrar prospecto
          </button>
        </div>
      </div>
    </Modal>
  );
}
