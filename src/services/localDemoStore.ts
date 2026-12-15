import type { MenuItem, Order, Reservation, UserProfile } from '../types/domain';
import { SEED_MENU_ITEMS } from './seedData';

const STORAGE_KEYS = {
  users: 'danfast_demo_users',
  sessionUid: 'danfast_demo_session_uid',
  menu: 'danfast_demo_menu',
  orders: 'danfast_demo_orders',
  reservations: 'danfast_demo_reservations',
};

type Listener = () => void;
const listeners = new Map<string, Set<Listener>>();

function notify(key: string): void {
  listeners.get(key)?.forEach((fn) => fn());
}

export function subscribeDemoKey(key: string, fn: Listener): () => void {
  const set = listeners.get(key) ?? new Set<Listener>();
  set.add(fn);
  listeners.set(key, set);
  return () => {
    listeners.get(key)?.delete(fn);
  };
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
  notify(key);
}

export const DEMO_KEYS = STORAGE_KEYS;

export function getDemoUsers(): UserProfile[] {
  return readJson<UserProfile[]>(STORAGE_KEYS.users, []);
}

export function saveDemoUsers(users: UserProfile[]): void {
  writeJson(STORAGE_KEYS.users, users);
}

export function getDemoSessionUid(): string | null {
  return localStorage.getItem(STORAGE_KEYS.sessionUid);
}

export function setDemoSessionUid(uid: string | null): void {
  if (uid) {
    localStorage.setItem(STORAGE_KEYS.sessionUid, uid);
  } else {
    localStorage.removeItem(STORAGE_KEYS.sessionUid);
  }
  notify(STORAGE_KEYS.sessionUid);
}

export function getDemoMenu(): MenuItem[] {
  const items = readJson<MenuItem[]>(STORAGE_KEYS.menu, []);
  if (items.length === 0) {
    writeJson(STORAGE_KEYS.menu, SEED_MENU_ITEMS);
    return SEED_MENU_ITEMS;
  }
  return items;
}

export function saveDemoMenu(items: MenuItem[]): void {
  writeJson(STORAGE_KEYS.menu, items);
}

export function deleteDemoMenuItem(itemId: string): void {
  saveDemoMenu(getDemoMenu().filter((item) => item.id !== itemId));
}

export function getDemoOrders(): Order[] {
  return readJson<Order[]>(STORAGE_KEYS.orders, []);
}

export function saveDemoOrders(orders: Order[]): void {
  writeJson(STORAGE_KEYS.orders, orders);
}

export function getDemoReservations(): Reservation[] {
  return readJson<Reservation[]>(STORAGE_KEYS.reservations, []);
}

export function saveDemoReservations(reservations: Reservation[]): void {
  writeJson(STORAGE_KEYS.reservations, reservations);
}
