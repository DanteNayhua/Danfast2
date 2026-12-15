import type { MenuCategory, OrderStatus, ReservationStatus } from '../types/domain';

export const DELIVERY_FEE = 2.5;
export const MAX_ITEM_QUANTITY = 20;
export const MAX_PARTY_SIZE = 10;
export const MIN_PARTY_SIZE = 1;
export const MAX_SLOT_CAPACITY = 40;
export const OPENING_HOUR = 11; // 11:00
export const CLOSING_HOUR = 22; // 22:00 (último bloque 21:30)

export const MENU_CATEGORIES: Array<{ id: MenuCategory | 'all'; label: string }> = [
  { id: 'all', label: 'Todo' },
  { id: 'combos', label: 'Combos' },
  { id: 'burgers', label: 'Burgers' },
  { id: 'pollo', label: 'Pollo' },
  { id: 'snacks', label: 'Snacks' },
  { id: 'bebidas', label: 'Bebidas' },
];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pendiente: 'Pendiente',
  en_preparacion: 'En preparación',
  listo: 'Listo para recoger',
  en_camino: 'En camino',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
};

export const RESERVATION_STATUS_LABELS: Record<ReservationStatus, string> = {
  solicitada: 'Solicitada',
  confirmada: 'Confirmada',
  rechazada: 'Rechazada',
  cancelada: 'Cancelada',
  completada: 'Completada',
};
