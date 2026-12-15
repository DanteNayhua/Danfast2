import type { OrderStatus, OrderType, UserRole } from '../types/domain';

export function getAllowedOrderTransitions(
  currentStatus: OrderStatus,
  orderType: OrderType,
  actorRole: UserRole,
): OrderStatus[] {
  if (actorRole === 'customer') {
    return currentStatus === 'pendiente' ? ['cancelado'] : [];
  }

  switch (currentStatus) {
    case 'pendiente':
      return ['en_preparacion', 'cancelado'];
    case 'en_preparacion':
      return [orderType === 'pickup' ? 'listo' : 'en_camino', 'cancelado'];
    case 'listo':
    case 'en_camino':
      return ['entregado'];
    case 'entregado':
    case 'cancelado':
      return [];
  }
}

export function canTransitionOrder(
  currentStatus: OrderStatus,
  nextStatus: OrderStatus,
  orderType: OrderType,
  actorRole: UserRole,
): boolean {
  return getAllowedOrderTransitions(currentStatus, orderType, actorRole).includes(
    nextStatus,
  );
}
