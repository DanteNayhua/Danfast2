import { DELIVERY_FEE, MAX_ITEM_QUANTITY } from '../config/constants';
import type { CartItem, OrderLineItem, OrderType } from '../types/domain';

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function buildOrderLineItems(cartItems: CartItem[]): OrderLineItem[] {
  return cartItems.map(({ item, quantity, notes }) => {
    if (!item.available) {
      throw new Error(`El platillo "${item.name}" está agotado.`);
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_ITEM_QUANTITY) {
      throw new Error(
        `Cantidad inválida para "${item.name}". Debe estar entre 1 y ${MAX_ITEM_QUANTITY}.`,
      );
    }
    const subtotal = roundCurrency(item.price * quantity);
    return {
      itemId: item.id,
      name: item.name,
      unitPrice: roundCurrency(item.price),
      quantity,
      ...(notes.trim() ? { notes: notes.trim() } : {}),
      subtotal,
    };
  });
}

export function calculateOrderTotals(
  lineItems: Pick<OrderLineItem, 'subtotal'>[],
  orderType: OrderType,
): { subtotal: number; deliveryFee: number; total: number } {
  if (lineItems.length === 0) {
    throw new Error('El carrito no puede estar vacío.');
  }
  const subtotal = roundCurrency(
    lineItems.reduce((sum, item) => sum + item.subtotal, 0),
  );
  const deliveryFee = orderType === 'delivery' ? DELIVERY_FEE : 0;
  const total = roundCurrency(subtotal + deliveryFee);

  return { subtotal, deliveryFee, total };
}
