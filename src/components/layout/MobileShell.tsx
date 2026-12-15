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
    <div className="min-h-screen bg-[#09090B] pb-24 text-zinc-100">
      <header className="sticky top-0 z-30 border-b border-zinc-800 bg-[#09090B]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-md items-center justify-between px-4 py-3">
          <Link to="/" aria-label="Inicio Danfast">
            <Logo />
          </Link>

          <div className="flex items-center gap-2">
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-orange-500/40 bg-orange-500/15 px-2.5 text-xs font-bold text-[#FB923C] transition hover:bg-orange-500/25"
              >
                <ShieldCheck className="h-4 w-4" />
                Admin
              </Link>
            )}
            <Link
              to="/carrito"
              aria-label="Abrir carrito"
              className="relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-[#F97316] px-3 text-[#09090B] shadow-xs transition hover:bg-[#EA580C]"
            >
              <ShoppingBag className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="ml-1.5 rounded-full bg-[#09090B] px-1.5 py-0.5 text-xs font-extrabold text-[#FB923C]">
                  {totalItems}
                </span>
              )}
            </Link>
          </div>
        </div>

        {!isFirebaseConfigured && (
          <div className="border-t border-orange-500/20 bg-orange-500/10 px-4 py-1.5 text-center text-[11px] font-medium text-orange-200">
            Modo local de prueba — Configura <code className="font-semibold">.env</code> para conectar Firebase en vivo.
          </div>
        )}
      </header>

      <main className="mx-auto max-w-md px-4 pt-4">{children}</main>

      <nav
        aria-label="Navegación principal"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-zinc-800 bg-[#09090B]/95 backdrop-blur-sm"
      >
        <div className="mx-auto grid max-w-md grid-cols-4">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition ${
                  isActive ? 'text-[#F97316]' : 'text-zinc-400 hover:text-white'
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
