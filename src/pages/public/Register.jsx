import { useState } from 'react';
import { Turnstile } from '../../components/auth/Turnstile.jsx';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore.js';
import { Button, Input, Alert, PasswordInput } from '../../components/ui/index.jsx';
import { useForm, v } from '../../lib/useForm.js';
import { AuthLayout } from '../../components/layout/AuthLayout.jsx';
import { GoogleButton } from '../../components/auth/GoogleButton.jsx';
import { fireConversion, pathAfterAuth } from '../../lib/conversions.js';
import { OtpForm } from '../../components/auth/OtpForm.jsx';
import { ContextChooser } from '../../components/auth/ContextChooser.jsx';
import { useSeo } from '../../lib/seo.js';
import { PAGE_SEO } from '../../content/pages.js';

export default function Register() {
  useSeo({
    ...PAGE_SEO.registro,
  });
  const navigate = useNavigate();
  const register = useAuthStore((s) => s.register);
  const pendingContext = useAuthStore((s) => s.pendingContext);
  const f = useForm(
    { name: '', email: '', password: '' },
    {
      name: v.compose(v.required('Escribe tu nombre'), v.minLen(2, 'Escribe tu nombre')),
      email: v.compose(v.required('Escribe tu correo'), v.email()),
      password: v.compose(v.required('Crea una contraseña'), v.minLen(8, 'Mínimo 8 caracteres')),
    }
  );
  const [password2, setPassword2] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [needsHuman, setNeedsHuman] = useState(false);
  // Estado pendiente de verificación de correo tras registrar.
  const [pending, setPending] = useState(null); // { email, devCode? }

  const mismatch = password2.length > 0 && f.values.password !== password2;

  // Tras crear/entrar la cuenta: si venía a aceptar una invitación, va a
  // aceptarla; si no, al onboarding (aún no tiene negocio propio).
  function afterAuth() {
    let inviteToken = '';
    try {
      inviteToken = localStorage.getItem('renbotia:inviteToken') || '';
    } catch {
      /* noop */
    }
    if (inviteToken) {
      // Colaborador invitado: no pasa por la página de gracias; la conversión se manda ya.
      fireConversion('signup');
      navigate(`/aceptar-invitacion?token=${inviteToken}`, { replace: true });
    } else {
      // Cuenta nueva: primero la página de gracias (manda la conversión), luego el onboarding.
      navigate(pathAfterAuth('/onboarding'), { replace: true });
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!f.validate()) return;
    if (f.values.password !== password2) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    setLoading(true);
    try {
      if (needsHuman && !turnstileToken) {
        setError('Espera un segundo: estamos confirmando que eres una persona.');
        return;
      }
      const res = await register({ ...f.values, ...(turnstileToken ? { turnstileToken } : {}) });
      // El registro ya no inicia sesión: pide verificar el correo por código.
      setPending({ email: res.email || f.values.email, devCode: res.devCode });
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo crear la cuenta');
    } finally {
      setLoading(false);
    }
  }

  // Paso de verificación de correo (tras registrar).
  // Tiene su negocio y además colabora en otros: elige a dónde entrar.
  if (pendingContext) {
    return (
      <AuthLayout
        title={pendingContext.name ? `Hola, ${pendingContext.name.split(' ')[0]}` : '¿A dónde quieres entrar?'}
        subtitle="Elige si entras como dueño de tu negocio o a un proyecto donde colaboras"
      >
        <ContextChooser onDone={afterAuth} />
      </AuthLayout>
    );
  }

  if (pending) {
    return (
      <AuthLayout
        title="Verifica tu correo"
        subtitle="Te enviamos un código de 6 dígitos para activar tu cuenta"
        footer={
          <p className="mt-6 text-center text-sm text-muted">
            ¿Correo equivocado?{' '}
            <button
              onClick={() => setPending(null)}
              className="font-medium text-brand-600 hover:underline"
            >
              Volver
            </button>
          </p>
        }
      >
        <OtpForm
          email={pending.email}
          mode="verify_email"
          devCode={pending.devCode}
          onVerified={() => afterAuth()}
        />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Crea tu cuenta"
      subtitle="Empieza a construir tu bot en minutos · gratis, sin tarjeta"
      footer={
        <p className="mt-6 text-center text-sm text-muted">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="font-medium text-brand-600 hover:underline">
            Inicia sesión
          </Link>
        </p>
      }
    >
      <GoogleButton
        onSuccess={afterAuth}
        onError={(e) => setError(e.response?.data?.message || 'No se pudo entrar con Google.')}
      />
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {error && <Alert variant="error">{error}</Alert>}
        <Input
          label="Nombre"
          name="name"
          autoComplete="name"
          enterKeyHint="next"
          required
          value={f.values.name}
          onChange={f.setField('name')}
          error={f.errors.name}
          placeholder="Tu nombre"
        />
        <Input
          label="Email"
          type="email"
          name="email"
          autoComplete="username"
          spellCheck={false}
          enterKeyHint="next"
          required
          value={f.values.email}
          onChange={f.setField('email')}
          error={f.errors.email}
          placeholder="tu@email.com"
        />
        <PasswordInput
          label="Contraseña"
          name="new-password"
          autoComplete="new-password"
          enterKeyHint="next"
          required
          value={f.values.password}
          onChange={f.setField('password')}
          error={f.errors.password}
          placeholder="Mínimo 8 caracteres"
        />
        <div>
          <Input
            label="Repetir contraseña"
            type="password"
            name="confirm-password"
            autoComplete="new-password"
            enterKeyHint="done"
            required
            value={password2}
            onChange={(e) => setPassword2(e.target.value)}
            placeholder="Vuelve a escribir tu contraseña"
          />
          {mismatch && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
              Las contraseñas no coinciden.
            </p>
          )}
        </div>
        <Turnstile onToken={setTurnstileToken} onReady={setNeedsHuman} />
        <Button type="submit" size="lg" className="w-full" disabled={loading || mismatch}>
          {loading ? 'Creando…' : 'Crear cuenta'}
        </Button>
        <p className="text-center text-xs text-subtle">
          Al crear tu cuenta aceptas los{' '}
          <Link to="/terminos" className="text-brand-600 hover:underline">
            Términos
          </Link>{' '}
          y el{' '}
          <Link to="/privacidad" className="text-brand-600 hover:underline">
            Aviso de Privacidad
          </Link>
          .
        </p>
      </form>
    </AuthLayout>
  );
}
