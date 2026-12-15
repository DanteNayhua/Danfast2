import { useEffect, useState, type FormEvent } from 'react';
import { ShieldAlert } from 'lucide-react';
import {
  MENU_CATEGORIES,
  ORDER_STATUS_LABELS,
  RESERVATION_STATUS_LABELS,
} from '../config/constants';
import { useAuth } from '../context/AuthContext';
import {
  createMenuItem,
  seedMenuIfEmpty,
  subscribeMenuItems,
  updateMenuItem,
} from '../services/menu.service';
import { subscribeAllOrders, updateOrderStatus } from '../services/orders.service';
import {
  subscribeAllReservations,
  updateReservationStatus,
} from '../services/reservations.service';
import type { MenuCategory, MenuItem, Order, Reservation } from '../types/domain';
import { formatCurrency } from '../utils/format';
import { getAllowedOrderTransitions } from '../utils/orderWorkflow';
import { getAllowedReservationTransitions } from '../utils/reservations';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';

export function AdminPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<'orders' | 'reservations' | 'menu'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);

  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPrice, setNewPrice] = useState('7.50');
  const [newCat, setNewCat] = useState<MenuCategory>('burgers');

  useEffect(() => {
    if (user?.role !== 'admin') return;
    const u1 = subscribeAllOrders(setOrders);
    const u2 = subscribeAllReservations(setReservations);
    const u3 = subscribeMenuItems(setMenu);
    return () => {
      u1();
      u2();
      u3();
    };
  }, [user]);

  if (!user || user.role !== 'admin') {
    return (
      <EmptyState
        icon={<ShieldAlert className="h-6 w-6" />}
        title="Acceso restringido"
        description="Esta sección es exclusiva para administradores del restaurante."
        ctaLabel="Volver al menú"
        ctaTo="/"
      />
    );
  }

  const handleAddDish = async (e: FormEvent) => {
    e.preventDefault();
    const parsedPrice = Number(newPrice);
    if (!newName.trim() || !Number.isFinite(parsedPrice) || parsedPrice <= 0) return;

    await createMenuItem({
      name: newName.trim(),
      description: newDesc.trim() || 'Preparado al momento con ingredientes frescos.',
      price: parsedPrice,
      category: newCat,
      imageUrl: '/favicon.svg',
      available: true,
      featured: false,
    });
    setNewName('');
    setNewDesc('');
    setNewPrice('7.50');
  };

  return (
    <div className="space-y-4 pb-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-xl font-extrabold">Panel Danfast</h1>
        <button
          type="button"
          onClick={() => void seedMenuIfEmpty()}
          className="rounded-xl border border-zinc-300 bg-white px-3 py-1.5 text-xs font-bold text-[#18181B]"
        >
          Cargar menú base
        </button>
      </div>

      <div className="grid grid-cols-3 rounded-xl bg-zinc-100 p-1">
        {(
          [
            ['orders', `Pedidos (${orders.length})`],
            ['reservations', `Reservas (${reservations.length})`],
            ['menu', `Menú (${menu.length})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`min-h-[38px] rounded-lg text-xs font-bold transition ${
              tab === key ? 'bg-white text-[#18181B] shadow-2xs' : 'text-[#52525B]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'orders' && (
        <div className="space-y-3">
          {orders.map((order) => {
            const transitions = getAllowedOrderTransitions(
              order.status,
              order.type,
              'admin',
            );
            return (
              <div
                key={order.id}
                className="rounded-2xl border border-zinc-200 bg-white p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-extrabold">
                    {order.orderCode} · {order.customerName}
                  </span>
                  <Badge tone="primary">{ORDER_STATUS_LABELS[order.status]}</Badge>
                </div>
                <p className="mt-1 text-xs text-[#52525B]">
                  {order.type.toUpperCase()} · {order.customerPhone} ·{' '}
                  {formatCurrency(order.total)}
                </p>
                {transitions.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {transitions.map((next) => (
                      <button
                        key={next}
                        type="button"
                        onClick={() =>
                          void updateOrderStatus({
                            order,
                            nextStatus: next,
                            actorRole: 'admin',
                          })
                        }
                        className="min-h-[36px] rounded-xl bg-[#18181B] px-3 text-xs font-bold text-white"
                      >
                        Pasar a {ORDER_STATUS_LABELS[next]}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {tab === 'reservations' && (
        <div className="space-y-3">
          {reservations.map((res) => {
            const transitions = getAllowedReservationTransitions(res.status, 'admin');
            return (
              <div
                key={res.id}
                className="rounded-2xl border border-zinc-200 bg-white p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-extrabold">
                    {res.date} {res.timeSlot} · {res.customerName}
                  </span>
                  <Badge tone="amber">{RESERVATION_STATUS_LABELS[res.status]}</Badge>
                </div>
                <p className="mt-1 text-xs text-[#52525B]">
                  {res.partySize} personas · Tel: {res.customerPhone}
                </p>
                {transitions.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {transitions.map((next) => (
                      <button
                        key={next}
                        type="button"
                        onClick={() =>
                          void updateReservationStatus({
                            reservation: res,
                            nextStatus: next,
                            actorRole: 'admin',
                          })
                        }
                        className="min-h-[36px] rounded-xl bg-[#18181B] px-3 text-xs font-bold text-white"
                      >
                        {RESERVATION_STATUS_LABELS[next]}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {tab === 'menu' && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddDish}
            className="space-y-2.5 rounded-2xl border border-zinc-200 bg-white p-4"
          >
            <h2 className="font-display text-sm font-bold">Nuevo platillo</h2>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Nombre del platillo"
              className="min-h-[42px] w-full rounded-xl border border-zinc-300 px-3 text-sm"
            />
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Descripción breve"
              className="min-h-[42px] w-full rounded-xl border border-zinc-300 px-3 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                step="0.1"
                min="0.5"
                required
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="min-h-[42px] rounded-xl border border-zinc-300 px-3 text-sm"
              />
              <select
                value={newCat}
                onChange={(e) => setNewCat(e.target.value as MenuCategory)}
                className="min-h-[42px] rounded-xl border border-zinc-300 bg-white px-3 text-sm"
              >
                {MENU_CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="min-h-[42px] w-full rounded-xl bg-[#E11D48] text-xs font-extrabold text-white"
            >
              Crear platillo
            </button>
          </form>

          <div className="space-y-2">
            {menu.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-2xl border border-zinc-200 bg-white p-3"
              >
                <div>
                  <p className="font-display text-sm font-bold">{item.name}</p>
                  <p className="text-xs text-[#52525B]">{formatCurrency(item.price)}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void updateMenuItem(item.id, { available: !item.available })
                  }
                  className={`min-h-[36px] rounded-xl px-3 text-xs font-bold ${
                    item.available
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-red-50 text-red-700'
                  }`}
                >
                  {item.available ? 'Disponible' : 'Agotado'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
