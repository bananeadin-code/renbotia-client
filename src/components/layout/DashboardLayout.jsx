import { useEffect, useRef, useState } from 'react';
import { PastDueBanner } from '../dashboard/PastDueBanner.jsx';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore.js';
import { useBusinessStore } from '../../store/businessStore.js';
import { Spinner } from '../ui/index.jsx';
import { Icon } from '../ui/Icon.jsx';
import { Logo } from '../ui/Logo.jsx';
import { ThemeToggle } from '../ui/ThemeToggle.jsx';
import { ProjectSwitcher } from './ProjectSwitcher.jsx';
import { canAccess } from '../../router/RequirePermission.jsx';

const NAV = [
  { to: '/dashboard', label: 'Inicio', end: true, icon: 'home' },
  { to: '/dashboard/entrenamiento', label: 'Entrenamiento', icon: 'academic' },
  { to: '/dashboard/simulador', label: 'Simulador', icon: 'message' },
  { to: '/dashboard/conversaciones', label: 'Conversaciones', icon: 'inbox' },
  { to: '/dashboard/analiticas', label: 'Analíticas', icon: 'chart' },
  { to: '/dashboard/conexiones', label: 'Conexiones', icon: 'link' },
  // Gestión se inserta aquí solo para Elite (ver más abajo).
  { to: '/dashboard/facturacion', label: 'Facturación', icon: 'card' },
  { to: '/dashboard/equipo', label: 'Equipo', icon: 'users' },
  { to: '/dashboard/actividad', label: 'Actividad', icon: 'clipboard' },
  { to: '/dashboard/ayuda', label: 'Ayuda', icon: 'message' },
];

/**
 * Layout privado. Carga el negocio del usuario; si no tiene, redirige al
 * onboarding. Sidebar fijo en desktop, drawer en móvil.
 */
const PAGE_TITLES = {
  '/dashboard': 'Inicio',
  '/dashboard/embudo': 'Embudo',
  '/dashboard/prospeccion': 'Prospección',
  '/dashboard/campanas': 'Campañas',
  '/dashboard/ayuda': 'Ayuda',
  '/dashboard/entrenamiento': 'Entrenamiento',
  '/dashboard/simulador': 'Simulador',
  '/dashboard/conversaciones': 'Conversaciones',
  '/dashboard/analiticas': 'Analíticas',
  '/dashboard/conexiones': 'Conexiones',
  '/dashboard/gestion': 'Gestión de trabajo',
  '/dashboard/facturacion': 'Facturación',
  '/dashboard/equipo': 'Equipo',
  '/dashboard/perfil': 'Perfil',
  '/dashboard/actividad': 'Actividad',
  '/dashboard/admin': 'Admin',
  '/dashboard/asistente-sitio': 'Asistente del sitio',
};

export function DashboardLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const { hasBusiness, business, subscription, role, access, load } = useBusinessStore();
  const [checking, setChecking] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  // ── Menú lateral: en escritorio es una barra fija; en móvil (< md) es un
  // cajón modal. Como el mismo <aside> cumple ambos papeles no puede ser un
  // <dialog>; hacemos a mano lo que un modal hace solo (guía navigation-drawer):
  // role="dialog" + aria-modal mientras está abierto, resto de la página inerte,
  // Escape para cerrar, foco al botón Cerrar al abrir y de vuelta al botón de
  // menú al cerrar. Cerrado en móvil queda inerte (Tab no entra a enlaces ocultos).
  const [isDrawer, setIsDrawer] = useState(() => !window.matchMedia('(min-width: 768px)').matches);
  const menuBtnRef = useRef(null);
  const closeBtnRef = useRef(null);
  const headerRef = useRef(null);
  const mainRef = useRef(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    const mql = window.matchMedia('(min-width: 768px)');
    const onChange = () => {
      setIsDrawer(!mql.matches);
      if (mql.matches) setMenuOpen(false);
    };
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  const drawerOpen = isDrawer && menuOpen;
  useEffect(() => {
    if (!drawerOpen) {
      if (wasOpen.current) menuBtnRef.current?.focus({ preventScroll: true });
      wasOpen.current = false;
      return undefined;
    }
    wasOpen.current = true;
    const outside = [headerRef.current, mainRef.current].filter(Boolean);
    outside.forEach((el) => {
      el.inert = true;
    });
    closeBtnRef.current?.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      outside.forEach((el) => {
        el.inert = false;
      });
      document.removeEventListener('keydown', onKey);
    };
  }, [drawerOpen]);

  // Título de pestaña por ruta del panel (evita heredar el <title> de una página
  // pública como "Precios…"). El panel no se indexa, pero mantiene coherencia.
  useEffect(() => {
    document.title = `${PAGE_TITLES[location.pathname] || 'Panel'} | RenBotIA`;
  }, [location.pathname]);

  useEffect(() => {
    load()
      .then((ok) => {
        if (!ok) navigate('/onboarding', { replace: true });
      })
      .catch(() => {})
      .finally(() => setChecking(false));
  }, [load, navigate]);

  // Gestión: solo plan Elite. Se inserta tras "Simulador".
  const isElite = subscription?.plan?.key === 'elite';
  let nav = NAV;
  if (isElite) {
    const i = NAV.findIndex((n) => n.to === '/dashboard/simulador');
    nav = [...NAV.slice(0, i + 1), { to: '/dashboard/gestion', label: 'Gestión de trabajo', icon: 'calendarCheck' }, ...NAV.slice(i + 1)];
  }
  // Colaboradores: Facturación es solo del dueño; el resto según su ROL (si su
  // rol no incluye un módulo, no aparece).
  if (role && role !== 'owner') {
    const NAV_MODULE = {
      '/dashboard/entrenamiento': ['training', 'view'],
      '/dashboard/simulador': ['simulator', 'edit'],
      '/dashboard/gestion': ['management', 'view'],
      '/dashboard/conversaciones': ['conversations', 'view'],
      '/dashboard/analiticas': ['analytics', 'view'],
      '/dashboard/conexiones': ['connections', 'view'],
      '/dashboard/equipo': ['team', 'view'],
      '/dashboard/actividad': ['activity', 'view'],
    };
    nav = nav.filter((n) => {
      if (n.to === '/dashboard/facturacion') return false;
      const rule = NAV_MODULE[n.to];
      if (!rule) return true;
      // Conversaciones también sirve para revisar las pruebas del simulador.
      if (n.to === '/dashboard/conversaciones') {
        return canAccess(access, role, 'conversations', 'view') || canAccess(access, role, 'simulator', 'edit');
      }
      return canAccess(access, role, rule[0], rule[1]);
    });
  }
  if (user?.role === 'admin' || user?.role === 'soporte')
    nav = [
      ...nav,
      { to: '/dashboard/embudo', label: 'Embudo', icon: 'filter' },
      { to: '/dashboard/prospeccion', label: 'Prospección', icon: 'send' },
    ];
  if (user?.role === 'admin' || user?.role === 'agencia') nav = [...nav, { to: '/dashboard/campanas', label: 'Campañas', icon: 'megaphone' }];
  if (user?.role === 'admin')
    nav = [
      ...nav,
      { to: '/dashboard/asistente-sitio', label: 'Asistente del sitio', icon: 'message' },
      { to: '/dashboard/admin', label: 'Admin', icon: 'shield' },
    ];

  async function handleLogout() {
    await logout();
    useBusinessStore.getState().reset();
    navigate('/login', { replace: true });
  }

  if (checking || hasBusiness === null) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner className="text-brand-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas">
      {/* Topbar (móvil) */}
      <header ref={headerRef} className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-surface/95 backdrop-blur-md px-4 py-3 md:hidden">
        <button
          ref={menuBtnRef}
          type="button"
          aria-expanded={menuOpen}
          aria-controls="panel-menu"
          onClick={() => setMenuOpen(true)}
          className="rounded-lg p-1 text-fg hover:bg-surface2"
          aria-label="Abrir menú"
        >
          <Icon name="menu" size={24} />
        </button>
        <Logo size={26} />
        <ThemeToggle />
      </header>

      <div className="flex">
        {/* Sidebar / Drawer */}
        {menuOpen && (
          <div
            className="fixed inset-0 z-30 bg-black/40 md:hidden"
            onClick={() => setMenuOpen(false)}
          />
        )}
        <aside
          id="panel-menu"
          role={isDrawer ? 'dialog' : undefined}
          aria-modal={drawerOpen ? 'true' : undefined}
          aria-label={isDrawer ? 'Menú' : undefined}
          inert={isDrawer && !menuOpen ? '' : undefined}
          className={`fixed z-40 h-full w-64 transform overflow-y-auto border-r border-line bg-surface p-4 transition-transform md:sticky md:top-0 md:z-0 md:h-screen md:translate-x-0 ${
            menuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="mb-6 flex items-center justify-between">
            <Logo size={28} />
            <button
              ref={closeBtnRef}
              type="button"
              className="rounded-lg p-1 text-muted hover:bg-surface2 md:hidden"
              onClick={() => setMenuOpen(false)}
              aria-label="Cerrar menú"
            >
              <Icon name="close" size={20} />
            </button>
          </div>

          {/* Tarjeta de la cuenta: negocio + correo, con acceso a Perfil (que ya no
              está en la lista de la barra). */}
          <div className="mb-4 overflow-hidden rounded-2xl border border-line bg-surface2">
            <div className="flex items-center gap-3 px-3 py-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-brand-500/15 text-sm font-bold text-brand-700 dark:text-brand-300">
                {business?.photo ? (
                  <img src={business.photo} alt="" className="h-full w-full object-cover" />
                ) : (
                  business?.name?.charAt(0).toUpperCase() || 'N'
                )}
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-fg">{business?.name}</div>
                <div className="truncate text-xs text-subtle">{user?.name || user?.email}</div>
                {user?.name && <div className="truncate text-[11px] text-subtle">{user?.email}</div>}
              </div>
            </div>
            <NavLink
              to="/dashboard/perfil"
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-2 border-t border-line px-3 py-2 text-xs font-semibold transition ${
                  isActive
                    ? 'bg-brand-100 font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300'
                    : 'text-muted hover:bg-surface hover:text-fg'
                }`
              }
            >
              <Icon name="user" size={14} />
              <span className="flex-1">Ver perfil</span>
              <Icon name="chevronRight" size={14} />
            </NavLink>
          </div>

          {/* Switcher de proyecto (solo si el usuario tiene más de uno). */}
          <ProjectSwitcher />

          <nav className="space-y-1">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-brand-100 font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300'
                      : 'text-muted hover:bg-surface2 hover:text-fg'
                  }`
                }
              >
                <Icon name={item.icon} size={18} />
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-6 space-y-1 border-t border-line pt-4">
            <div className="flex items-center justify-between rounded-lg px-3 py-1.5">
              <span className="text-sm font-medium text-muted">Tema</span>
              <ThemeToggle />
            </div>
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted hover:bg-red-500/10 hover:text-red-500"
            >
              <Icon name="logout" size={18} /> Cerrar sesión
            </button>
          </div>
        </aside>

        {/* Contenido: el sidebar queda pegado al borde; solo el módulo se
            centra y se limita en ancho (evita que la barra se "desprenda"
            en pantallas anchas o al alejar el zoom). */}
        <main ref={mainRef} className="min-h-screen min-w-0 flex-1 p-4 md:p-8">
          <div className="mx-auto max-w-[100rem]">
            <PastDueBanner />
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
