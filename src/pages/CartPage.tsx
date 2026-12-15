import { useState, type FormEvent } from 'react';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { DELIVERY_FEE, MAX_ITEM_QUANTITY } from '../config/constants';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { createOrder } from '../services/orders.service';
import type { OrderType, PaymentMethod } from '../types/domain';
import { formatCurrency } from '../utils/format';
import { EmptyState } from '../components/ui/EmptyState';

export function CartPage() {
  const { items, subtotal, updateQuantity, removeItem, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [orderType, setOrderType] = useState<OrderType>('pickup');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [address, setAddress] = useState(user?.defaultAddress ?? '');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const deliveryFee = orderType === 'delivery' ? DELIVERY_FEE : 0;
  const total = subtotal + deliveryFee;

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingBag className="h-6 w-6" />}
        title="Tu carrito está vacío"
        description="Agrega tus combos o hamburguesas favoritas desde el menú."
        ctaLabel="Explorar menú"
        ctaTo="/"
      />
    );
  }

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!user) {
      navigate('/auth', { state: { from: '/carrito' } });
      return;
    }

    setIsSubmitting(true);
    try {
      await createOrder({
        userId: user.uid,
        customerName: user.displayName,
        customerPhone: phone,
        type: orderType,
        address,
        paymentMethod,
        cartItems: items,
      });
      clearCart();
      navigate('/pedidos');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo procesar tu pedido.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 pb-6">
      <h1 className="font-display text-xl font-extrabold text-white">Tu Carrito</h1>

      <div className="space-y-2.5">
        {items.map((entry) => (
          <div
            key={`${entry.item.id}-${entry.notes}`}
            className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-800 bg-[#18181B] p-3"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-sm font-bold text-white">
                {entry.item.name}
              </p>
              {entry.notes && (
                <p className="truncate text-xs text-zinc-400">Nota: {entry.notes}</p>
              )}
              <p className="mt-1 text-xs font-semibold text-[#FB923C]">
                {formatCurrency(entry.item.price * entry.quantity)}
              </p>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label={`Restar ${entry.item.name}`}
                onClick={() =>
                  updateQuantity(entry.item.id, entry.notes, entry.quantity - 1)
                }
                className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg bg-zinc-800 text-zinc-200 hover:bg-zinc-700"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[24px] text-center text-xs font-bold text-white">
                {entry.quantity}
              </span>
              <button
                type="button"
                aria-label={`Sumar ${entry.item.name}`}
                onClick={() =>
                  updateQuantity(
                    entry.item.id,
                    entry.notes,
                    Math.min(MAX_ITEM_QUANTITY, entry.quantity + 1),
                  )
                }
                className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg bg-zinc-800 text-zinc-200 hover:bg-zinc-700"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label={`Eliminar ${entry.item.name}`}
                onClick={() => removeItem(entry.item.id, entry.notes)}
                className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-zinc-400 hover:text-red-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <form
        onSubmit={handleCheckout}
        className="space-y-4 rounded-2xl border border-zinc-800 bg-[#18181B] p-4"
      >
        <div>
          <span className="block text-xs font-bold text-zinc-400">
            Modalidad de entrega
          </span>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {(['pickup', 'delivery'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setOrderType(mode)}
                className={`min-h-[44px] rounded-xl border text-xs font-bold transition ${
                  orderType === mode
                    ? 'border-[#F97316] bg-orange-500/15 text-[#FB923C]'
                    : 'border-zinc-700 bg-zinc-900 text-zinc-300'
                }`}
              >
                {mode === 'pickup' ? 'Recoger en local' : `Delivery (+${formatCurrency(DELIVERY_FEE)})`}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="checkout-phone" className="block text-xs font-bold text-zinc-400">
            Teléfono de contacto
          </label>
          <input
            id="checkout-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Ej. 5512345678"
            className="mt-1 min-h-[44px] w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 text-sm text-white placeholder:text-zinc-500 focus:border-[#F97316] focus:outline-none"
          />
        </div>

        {orderType === 'delivery' && (
          <div>
            <label
              htmlFor="checkout-address"
              className="block text-xs font-bold text-zinc-400"
            >
              Dirección de entrega
            </label>
            <textarea
              id="checkout-address"
              required
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Calle, número, referencias..."
              className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-900 p-3 text-sm text-white placeholder:text-zinc-500 focus:border-[#F97316] focus:outline-none"
            />
          </div>
        )}

        <div>
          <label htmlFor="payment-method" className="block text-xs font-bold text-zinc-400">
            Método de pago al recibir / en caja
          </label>
          <select
            id="payment-method"
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 text-sm text-white focus:border-[#F97316] focus:outline-none"
          >
            <option value="cash">Efectivo</option>
            <option value="card_on_delivery">Tarjeta en terminal al recibir</option>
          </select>
        </div>

        <div className="space-y-1 border-t border-zinc-800 pt-3 text-sm">
          <div className="flex justify-between text-zinc-400">
            <span>Subtotal</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between text-zinc-400">
            <span>Envío</span>
            <span>{formatCurrency(deliveryFee)}</span>
          </div>
          <div className="flex justify-between font-display text-base font-extrabold text-white">
            <span>Total</span>
            <span className="text-[#FB923C]">{formatCurrency(total)}</span>
          </div>
        </div>

        {error && (
          <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/15 px-3 py-2 text-xs font-semibold text-red-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="min-h-[48px] w-full rounded-xl bg-[#F97316] text-sm font-extrabold text-[#09090B] transition hover:bg-[#EA580C] disabled:opacity-60"
        >
          {!user
            ? 'Inicia sesión para confirmar'
            : isSubmitting
              ? 'Enviando pedido...'
              : `Confirmar pedido · ${formatCurrency(total)}`}
        </button>
      </form>
    </div>
  );
}
