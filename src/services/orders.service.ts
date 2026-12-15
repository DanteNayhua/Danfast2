import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { isFirebaseConfigured } from '../config/env';
import type {
  CartItem,
  Order,
  OrderStatus,
  OrderType,
  PaymentMethod,
  UserRole,
} from '../types/domain';
import { generateOrderCode } from '../utils/format';
import { canTransitionOrder } from '../utils/orderWorkflow';
import { buildOrderLineItems, calculateOrderTotals } from '../utils/pricing';
import { validateCheckoutInput } from '../utils/validation';
import {
  DEMO_KEYS,
  getDemoMenu,
  getDemoOrders,
  saveDemoOrders,
  subscribeDemoKey,
} from './localDemoStore';

function mapOrderDoc(id: string, data: Record<string, unknown>): Order {
  return {
    id,
    orderCode: String(data.orderCode ?? ''),
    userId: String(data.userId ?? ''),
    customerName: String(data.customerName ?? ''),
    customerPhone: String(data.customerPhone ?? ''),
    type: (data.type as OrderType) ?? 'pickup',
    address: data.address ? String(data.address) : undefined,
    items: (data.items as Order['items']) ?? [],
    subtotal: Number(data.subtotal ?? 0),
    deliveryFee: Number(data.deliveryFee ?? 0),
    total: Number(data.total ?? 0),
    paymentMethod: (data.paymentMethod as PaymentMethod) ?? 'cash',
    status: (data.status as OrderStatus) ?? 'pendiente',
    createdAt: String(data.createdAt ?? ''),
    updatedAt: String(data.updatedAt ?? ''),
  };
}

export function subscribeUserOrders(
  userId: string,
  callback: (orders: Order[]) => void,
): () => void {
  if (!isFirebaseConfigured || !db) {
    const emit = () =>
      callback(
        getDemoOrders()
          .filter((o) => o.userId === userId)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      );
    emit();
    return subscribeDemoKey(DEMO_KEYS.orders, emit);
  }

  const q = query(
    collection(db, 'orders'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
  );
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => mapOrderDoc(d.id, d.data())));
  });
}

export function subscribeAllOrders(callback: (orders: Order[]) => void): () => void {
  if (!isFirebaseConfigured || !db) {
    const emit = () =>
      callback(
        [...getDemoOrders()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      );
    emit();
    return subscribeDemoKey(DEMO_KEYS.orders, emit);
  }

  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => mapOrderDoc(d.id, d.data())));
  });
}

export async function createOrder(params: {
  userId: string;
  customerName: string;
  customerPhone: string;
  type: OrderType;
  address?: string;
  paymentMethod: PaymentMethod;
  cartItems: CartItem[];
}): Promise<Order> {
  const check = validateCheckoutInput({
    type: params.type,
    phone: params.customerPhone,
    address: params.address,
  });
  if (!check.valid) {
    throw new Error(check.error);
  }

  let verifiedCart = params.cartItems;
  if (!isFirebaseConfigured || !db) {
    const latestMenu = getDemoMenu();
    verifiedCart = params.cartItems.map((ci) => {
      const fresh = latestMenu.find((m) => m.id === ci.item.id);
      if (!fresh || !fresh.available) {
        throw new Error(`El platillo "${ci.item.name}" ya no está disponible.`);
      }
      return { ...ci, item: fresh };
    });
  } else {
    const firestore = db;
    verifiedCart = await Promise.all(
      params.cartItems.map(async (ci) => {
        const snap = await getDoc(doc(firestore, 'menuItems', ci.item.id));
        if (!snap.exists() || !snap.data().available) {
          throw new Error(`El platillo "${ci.item.name}" ya no está disponible.`);
        }
        return {
          ...ci,
          item: {
            ...ci.item,
            price: Number(snap.data().price),
            available: Boolean(snap.data().available),
          },
        };
      }),
    );
  }

  const items = buildOrderLineItems(verifiedCart);
  const { subtotal, deliveryFee, total } = calculateOrderTotals(items, params.type);
  const now = new Date().toISOString();

  const payload: Omit<Order, 'id'> = {
    orderCode: generateOrderCode(),
    userId: params.userId,
    customerName: params.customerName,
    customerPhone: params.customerPhone.trim(),
    type: params.type,
    ...(params.type === 'delivery' && params.address
      ? { address: params.address.trim() }
      : {}),
    items,
    subtotal,
    deliveryFee,
    total,
    paymentMethod: params.paymentMethod,
    status: 'pendiente',
    createdAt: now,
    updatedAt: now,
  };

  if (!isFirebaseConfigured || !db) {
    const created: Order = { ...payload, id: `ord-${Date.now()}` };
    saveDemoOrders([created, ...getDemoOrders()]);
    return created;
  }

  const ref = await addDoc(collection(db, 'orders'), payload);
  return { ...payload, id: ref.id };
}

export async function updateOrderStatus(params: {
  order: Order;
  nextStatus: OrderStatus;
  actorRole: UserRole;
}): Promise<void> {
  if (
    !canTransitionOrder(
      params.order.status,
      params.nextStatus,
      params.order.type,
      params.actorRole,
    )
  ) {
    throw new Error('Transición de estado no permitida para este pedido.');
  }

  const now = new Date().toISOString();
  if (!isFirebaseConfigured || !db) {
    saveDemoOrders(
      getDemoOrders().map((o) =>
        o.id === params.order.id
          ? { ...o, status: params.nextStatus, updatedAt: now }
          : o,
      ),
    );
    return;
  }

  await updateDoc(doc(db, 'orders', params.order.id), {
    status: params.nextStatus,
    updatedAt: now,
  });
}
