export type UserRole = 'customer' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phone?: string;
  defaultAddress?: string;
  role: UserRole;
  createdAt: string;
}

export type MenuCategory = 'combos' | 'burgers' | 'pollo' | 'snacks' | 'bebidas';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: MenuCategory;
  imageUrl: string;
  available: boolean;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  item: MenuItem;
  quantity: number;
  notes: string;
}

export type OrderType = 'pickup' | 'delivery';
export type PaymentMethod = 'cash' | 'card_on_delivery';
export type OrderStatus =
  | 'pendiente'
  | 'en_preparacion'
  | 'listo'
  | 'en_camino'
  | 'entregado'
  | 'cancelado';

export interface OrderLineItem {
  itemId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  notes?: string;
  subtotal: number;
}

export interface Order {
  id: string;
  orderCode: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  type: OrderType;
  address?: string;
  items: OrderLineItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export type ReservationStatus =
  | 'solicitada'
  | 'confirmada'
  | 'rechazada'
  | 'cancelada'
  | 'completada';

export interface Reservation {
  id: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // HH:mm
  partySize: number;
  notes?: string;
  status: ReservationStatus;
  createdAt: string;
  updatedAt: string;
}
