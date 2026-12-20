import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { trackPageView } from './lib/tracking.js';
import { useAuthStore } from './store/authStore.js';
import { useThemeStore } from './store/themeStore.js';
import { ProtectedRoute } from './router/ProtectedRoute.jsx';
import { captureReferral } from './lib/referral.js';
import { RequirePermission, RequireAccess } from './router/RequirePermission.jsx';
import ScrollToTop from './router/ScrollToTop.jsx';
import { Toaster } from './components/ui/Toaster.jsx';
import { ConfirmDialog } from './components/ui/ConfirmDialog.jsx';
import { StepUpDialog } from './components/auth/StepUpDialog.jsx';
import { RequireOwner } from './router/RequirePermission.jsx';
import { Spinner } from './components/ui/index.jsx';

// La Landing va EAGER (es el LCP y la página más importante para SEO); el resto
// se carga bajo demanda (code-splitting) para aligerar el bundle inicial —
// especialmente el dashboard (recharts) y facturación (Stripe).
import Landing from './pages/public/Landing.jsx';
import { CookieBanner } from './components/ui/CookieBanner.jsx';

const named = (p, name) => lazy(() => p().then((m) => ({ default: m[name] })));

// Público
const Pricing = lazy(() => import('./pages/public/Pricing.jsx'));
const Blog = lazy(() => import('./pages/public/Blog.jsx'));
const BlogPost = lazy(() => import('./pages/public/BlogPost.jsx'));
const Solutions = lazy(() => import('./pages/public/Solutions.jsx'));
const Solution = lazy(() => import('./pages/public/Solution.jsx'));
const CityHub = lazy(() => import('./pages/public/CityHub.jsx'));
const Status = lazy(() => import('./pages/public/Status.jsx'));
const ThankYou = lazy(() => import('./pages/public/ThankYou.jsx'));
const ProspectDemo = lazy(() => import('./pages/public/ProspectDemo.jsx'));
const Contact = lazy(() => import('./pages/public/Contact.jsx'));
const Legal = lazy(() => import('./pages/public/Legal.jsx'));
const Login = lazy(() => import('./pages/public/Login.jsx'));
const Register = lazy(() => import('./pages/public/Register.jsx'));
const ForgotPassword = lazy(() => import('./pages/public/ForgotPassword.jsx'));
const ResetPassword = lazy(() => import('./pages/public/ResetPassword.jsx'));
const AcceptInvitation = lazy(() => import('./pages/public/AcceptInvitation.jsx'));
const NotFound = lazy(() => import('./pages/public/NotFound.jsx'));
// Chat del widget web (se abre dentro de un iframe en el sitio del negocio).
const WidgetChat = lazy(() => import('./pages/public/WidgetChat.jsx'));

// Onboarding
const OnboardingWizard = lazy(() => import('./pages/onboarding/OnboardingWizard.jsx'));

// Dashboard (privado)
const DashboardLayout = named(() => import('./components/layout/DashboardLayout.jsx'), 'DashboardLayout');
const Dashboard = lazy(() => import('./pages/dashboard/Dashboard.jsx'));
const BotTraining = lazy(() => import('./pages/dashboard/BotTraining.jsx'));
const Simulator = lazy(() => import('./pages/dashboard/Simulator.jsx'));
const Conversations = lazy(() => import('./pages/dashboard/Conversations.jsx'));
const Analytics = lazy(() => import('./pages/dashboard/Analytics.jsx'));
const Connections = named(() => import('./pages/dashboard/Connections.jsx'), 'Connections');
const Management = lazy(() => import('./pages/dashboard/Management.jsx'));
const Billing = lazy(() => import('./pages/dashboard/Billing.jsx'));
const Profile = lazy(() => import('./pages/dashboard/Profile.jsx'));
const Activity = lazy(() => import('./pages/dashboard/Activity.jsx'));
const Team = lazy(() => import('./pages/dashboard/Team.jsx'));
const AdminPanel = lazy(() => import('./pages/admin/AdminPanel.jsx'));
const SiteAssistant = lazy(() => import('./pages/dashboard/SiteAssistant.jsx'));
const Embudo = lazy(() => import('./pages/dashboard/Embudo.jsx'));
const Prospeccion = lazy(() => import('./pages/dashboard/Prospeccion.jsx'));
const Campanas = lazy(() => import('./pages/dashboard/Campanas.jsx'));
const Ayuda = lazy(() => import('./pages/dashboard/Ayuda.jsx'));

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas">
      <Spinner className="text-brand-600" />
    </div>
  );
}

export default function App() {
  const bootstrap = useAuthStore((s) => s.bootstrap);
  const initTheme = useThemeStore((s) => s.init);
  const { pathname } = useLocation();

  // PageView del Píxel de Meta en cada cambio de página (solo con consentimiento).
  useEffect(() => {
    trackPageView(pathname);
  }, [pathname]);

  // Al cargar la app: recupera sesión (cookie de refresh) e inicializa el tema.
  // El widget web (/w/…) corre en un iframe ajeno y no usa sesión: no se intenta
  // refrescar la cuenta ahí.
  useEffect(() => {
    captureReferral(); // ?ref=CODIGO de un enlace de invitación
    initTheme();
    if (!window.location.pathname.startsWith('/w/')) bootstrap();
  }, [bootstrap, initTheme]);

  return (
    <>
    <ScrollToTop />
    <Suspense fallback={<RouteFallback />}>
    <Routes>
      {/* Público */}
      <Route path="/" element={<Landing />} />
      <Route path="/precios" element={<Pricing />} />
      <Route path="/blog" element={<Blog />} />
      <Route path="/blog/:slug" element={<BlogPost />} />
      <Route path="/soluciones" element={<Solutions />} />
      <Route path="/soluciones/:slug" element={<Solution />} />
      <Route path="/soluciones/:slug/:ciudad" element={<Solution />} />
      <Route path="/bot-whatsapp/:ciudad" element={<CityHub />} />
      <Route path="/status" element={<Status />} />
      <Route path="/contacto" element={<Contact />} />
      <Route path="/privacidad" element={<Legal slug="privacidad" />} />
      <Route path="/terminos" element={<Legal slug="terminos" />} />
      <Route path="/eliminar-datos" element={<Legal slug="eliminar-datos" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<Register />} />
      <Route path="/recuperar" element={<ForgotPassword />} />
      <Route path="/restablecer" element={<ResetPassword />} />
      <Route path="/aceptar-invitacion" element={<AcceptInvitation />} />
      {/* Páginas de agradecimiento (conversiones; noindex) */}
      <Route path="/gracias-prueba-gratis" element={<ThankYou kind="free" />} />
      <Route path="/gracias-suscripcion" element={<ThankYou kind="subscription" />} />
      <Route path="/w/:key" element={<WidgetChat />} />
      <Route path="/demo/:slug" element={<ProspectDemo />} />

      {/* Onboarding (requiere sesión, pero no negocio) */}
      <Route
        path="/onboarding"
        element={
          <ProtectedRoute>
            <OnboardingWizard />
          </ProtectedRoute>
        }
      />

      {/* Dashboard (requiere sesión + negocio) */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="entrenamiento" element={<RequireAccess module="training"><BotTraining /></RequireAccess>} />
        <Route path="simulador" element={<RequireAccess module="simulator" level="edit"><Simulator /></RequireAccess>} />
        <Route path="conversaciones" element={<Conversations />} />
        <Route path="analiticas" element={<RequireAccess module="analytics"><Analytics /></RequireAccess>} />
        <Route path="conexiones" element={<RequireAccess module="connections"><Connections /></RequireAccess>} />
        <Route path="gestion" element={<RequireAccess module="management"><Management /></RequireAccess>} />
        <Route path="facturacion" element={<RequireOwner><Billing /></RequireOwner>} />
        <Route path="equipo" element={<RequireAccess module="team"><Team /></RequireAccess>} />
        <Route path="perfil" element={<Profile />} />
        <Route path="ayuda" element={<Ayuda />} />
        <Route path="actividad" element={<RequireAccess module="activity"><Activity /></RequireAccess>} />
        <Route
          path="embudo"
          element={
            <ProtectedRoute role={['admin', 'soporte']}>
              <Embudo />
            </ProtectedRoute>
          }
        />
        <Route
          path="prospeccion"
          element={
            <ProtectedRoute role={['admin', 'soporte']}>
              <Prospeccion />
            </ProtectedRoute>
          }
        />
        <Route
          path="campanas"
          element={
            <ProtectedRoute role={['admin', 'agencia']}>
              <Campanas />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin"
          element={
            <ProtectedRoute role="admin">
              <AdminPanel />
            </ProtectedRoute>
          }
        />
        <Route
          path="asistente-sitio"
          element={
            <ProtectedRoute role="admin">
              <SiteAssistant />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
    </Suspense>
    <Toaster />
    <CookieBanner />
    <ConfirmDialog />
    <StepUpDialog />
    </>
  );
}
