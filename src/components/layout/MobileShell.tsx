import type { ReactNode } from 'react';
import {
  CalendarClock,
  ClipboardList,
  ShieldCheck,
  ShoppingBag,
  User,
  UtensilsCrossed,
} from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { isFirebaseConfigured } from '../../config/env';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { Logo } from '../ui/Logo';

export function MobileShell({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { totalItems } = useCart();

  const navItems = [
    { to: '/', label: 'Menú', icon: UtensilsCrossed },
    { to: '/pedidos', label: 'Pedidos', icon: ClipboardList },
    { to: '/reservas', label: 'Reservas', icon: CalendarClock },
    { to: '/perfil', label: 'Perfil', icon: User },
  ];

  return (
    <div className="min-h-screen bg-[#FFFBF7] pb-24 text-[#18181B]">
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-[#FFFBF7]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-md items-center justify-between px-4 py-3">
          <Link to="/" aria-label="Inicio Danfast">
            <Logo />
          </Link>

          <div className="flex items-center gap-2">
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-2.5 text-xs font-bold text-[#B45309] transition hover:bg-amber-100"
              >
                <ShieldCheck className="h-4 w-4" />
                Admin
              </Link>
            )}
            <Link
              to="/carrito"
              aria-label="Abrir carrito"
              className="relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-[#E11D48] px-3 text-white shadow-xs transition hover:bg-[#BE123C]"
            >
              <ShoppingBag className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="ml-1.5 rounded-full bg-[#F59E0B] px-1.5 py-0.5 text-xs font-extrabold text-[#18181B]">
                  {totalItems}
                </span>
              )}
            </Link>
          </div>
        </div>

        {!isFirebaseConfigured && (
          <div className="border-t border-amber-200 bg-amber-50 px-4 py-1.5 text-center text-[11px] font-medium text-amber-900">
            Modo local de prueba — Configura <code className="font-semibold">.env</code> para conectar Firebase en vivo.
          </div>
        )}
      </header>

      <main className="mx-auto max-w-md px-4 pt-4">{children}</main>

      <nav
        aria-label="Navegación principal"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-zinc-200 bg-white/95 backdrop-blur-sm"
      >
        <div className="mx-auto grid max-w-md grid-cols-4">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition ${
                  isActive ? 'text-[#E11D48]' : 'text-[#52525B] hover:text-[#18181B]'
                }`
              }
            >
              <Icon className="h-5 w-5" />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
