import { useEffect, useState } from 'react';
import { ClipboardList } from 'lucide-react';
import { ORDER_STATUS_LABELS } from '../config/constants';
import { useAuth } from '../context/AuthContext';
import { subscribeUserOrders, updateOrderStatus } from '../services/orders.service';
import type { Order, OrderStatus } from '../types/domain';
import { formatCurrency } from '../utils/format';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';

function statusTone(status: OrderStatus) {
  switch (status) {
    case 'pendiente':
      return 'amber';
    case 'en_preparacion':
    case 'en_camino':
      return 'primary';
    case 'listo':
    case 'entregado':
      return 'success';
    case 'cancelado':
      return 'danger';
  }
}

export function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setOrders([]);
      return;
    }
    return subscribeUserOrders(user.uid, setOrders);
  }, [user]);

  if (!user) {
    return (
      <EmptyState
        icon={<ClipboardList className="h-6 w-6" />}
        title="Inicia sesión para ver tus pedidos"
        description="Consulta el estado de tus órdenes en tiempo real desde tu cuenta Danfast."
        ctaLabel="Iniciar sesión"
        ctaTo="/auth"
      />
    );
  }

  const handleCancel = async (order: Order) => {
    setError(null);
    try {
      await updateOrderStatus({
        order,
        nextStatus: 'cancelado',
        actorRole: 'customer',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cancelar el pedido.');
    }
  };

  return (
    <div className="space-y-4 pb-6">
      <h1 className="font-display text-xl font-extrabold text-white">Mis Pedidos</h1>

      {error && (
        <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/15 px-3 py-2 text-xs font-semibold text-red-300">
          {error}
        </p>
      )}

      {orders.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="h-6 w-6" />}
          title="Aún no tienes pedidos"
          description="Cuando hagas tu primer pedido podrás seguir su preparación aquí."
          ctaLabel="Explorar menú"
          ctaTo="/"
        />
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <article
              key={order.id}
              className="rounded-2xl border border-zinc-800 bg-[#18181B] p-4 shadow-2xs"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="font-display text-sm font-extrabold text-white">
                    {order.orderCode}
                  </span>
                  <p className="text-xs text-zinc-400">
                    {order.type === 'pickup' ? 'Recoger en local' : 'Delivery'} ·{' '}
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>
                <Badge tone={statusTone(order.status)}>
                  {ORDER_STATUS_LABELS[order.status]}
                </Badge>
              </div>

              <ul className="mt-3 space-y-1 border-t border-zinc-800 pt-2 text-xs text-zinc-400">
                {order.items.map((item, idx) => (
                  <li key={`${item.itemId}-${idx}`} className="flex justify-between">
                    <span>
                      {item.quantity}x {item.name}
                      {item.notes ? ` (${item.notes})` : ''}
                    </span>
                    <span className="font-semibold text-zinc-100">
                      {formatCurrency(item.subtotal)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-3 flex items-center justify-between border-t border-zinc-800 pt-2">
                <span className="font-display text-sm font-extrabold text-[#FB923C]">
                  Total: {formatCurrency(order.total)}
                </span>
                {order.status === 'pendiente' && (
                  <button
                    type="button"
                    onClick={() => handleCancel(order)}
                    className="min-h-[38px] rounded-xl border border-red-500/40 bg-red-500/10 px-3 text-xs font-bold text-red-300 hover:bg-red-500/20"
                  >
                    Cancelar pedido
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
