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

export const DEFAULT_MENU_IMAGES: Record<MenuCategory, string> = {
  combos:
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="%2309090B"/><circle cx="160" cy="100" r="64" fill="%23F97316"/><rect x="106" y="88" width="108" height="24" rx="12" fill="%2318181B"/><text x="160" y="105" font-family="sans-serif" font-size="16" font-weight="bold" fill="%23FB923C" text-anchor="middle">COMBO</text></svg>',
  burgers:
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="%2318181B"/><circle cx="160" cy="100" r="60" fill="%23F97316"/><text x="160" y="106" font-family="sans-serif" font-size="16" font-weight="bold" fill="%2309090B" text-anchor="middle">BURGER</text></svg>',
  pollo:
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="%2309090B"/><circle cx="160" cy="100" r="60" fill="%23EA580C"/><text x="160" y="106" font-family="sans-serif" font-size="16" font-weight="bold" fill="%23FFFFFF" text-anchor="middle">POLLO</text></svg>',
  snacks:
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="%2318181B"/><circle cx="160" cy="100" r="56" fill="%23FB923C"/><text x="160" y="106" font-family="sans-serif" font-size="16" font-weight="bold" fill="%2309090B" text-anchor="middle">SNACK</text></svg>',
  bebidas:
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="%2309090B"/><circle cx="160" cy="100" r="56" fill="%23F97316"/><text x="160" y="106" font-family="sans-serif" font-size="16" font-weight="bold" fill="%2309090B" text-anchor="middle">BEBIDA</text></svg>',
};

export function getDefaultMenuImage(category: MenuCategory): string {
  return DEFAULT_MENU_IMAGES[category] ?? DEFAULT_MENU_IMAGES.burgers;
}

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
