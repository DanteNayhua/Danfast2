import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { isFirebaseConfigured } from '../config/env';
import type { MenuCategory, MenuItem } from '../types/domain';
import { DEMO_KEYS, getDemoMenu, saveDemoMenu, subscribeDemoKey } from './localDemoStore';
import { SEED_MENU_ITEMS } from './seedData';

function mapMenuDoc(id: string, data: Record<string, unknown>): MenuItem {
  return {
    id,
    name: String(data.name ?? ''),
    description: String(data.description ?? ''),
    price: Number(data.price ?? 0),
    category: (data.category as MenuCategory) ?? 'burgers',
    imageUrl: String(data.imageUrl ?? ''),
    available: Boolean(data.available ?? true),
    featured: Boolean(data.featured ?? false),
    createdAt: String(data.createdAt ?? ''),
    updatedAt: String(data.updatedAt ?? ''),
  };
}

export function subscribeMenuItems(callback: (items: MenuItem[]) => void): () => void {
  if (!isFirebaseConfigured || !db) {
    callback(getDemoMenu());
    return subscribeDemoKey(DEMO_KEYS.menu, () => callback(getDemoMenu()));
  }

  const q = query(collection(db, 'menuItems'), orderBy('name', 'asc'));
  return onSnapshot(q, (snapshot) => {
    const items = snapshot.docs.map((d) => mapMenuDoc(d.id, d.data()));
    callback(items);
  });
}

export async function seedMenuIfEmpty(): Promise<number> {
  if (!isFirebaseConfigured || !db) {
    const current = getDemoMenu();
    return current.length;
  }

  const snap = await getDocs(collection(db, 'menuItems'));
  if (!snap.empty) return snap.size;

  const firestore = db;
  await Promise.all(
    SEED_MENU_ITEMS.map((item) =>
      setDoc(doc(firestore, 'menuItems', item.id), {
        name: item.name,
        description: item.description,
        price: item.price,
        category: item.category,
        imageUrl: item.imageUrl,
        available: item.available,
        featured: item.featured,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
      }),
    ),
  );
  return SEED_MENU_ITEMS.length;
}

export async function createMenuItem(
  input: Omit<MenuItem, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<void> {
  const now = new Date().toISOString();
  if (!isFirebaseConfigured || !db) {
    const next: MenuItem = {
      ...input,
      id: `item-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    };
    saveDemoMenu([...getDemoMenu(), next]);
    return;
  }

  await addDoc(collection(db, 'menuItems'), {
    ...input,
    createdAt: now,
    updatedAt: now,
  });
}

export async function updateMenuItem(
  itemId: string,
  updates: Partial<Omit<MenuItem, 'id' | 'createdAt'>>,
): Promise<void> {
  const now = new Date().toISOString();
  if (!isFirebaseConfigured || !db) {
    saveDemoMenu(
      getDemoMenu().map((item) =>
        item.id === itemId ? { ...item, ...updates, updatedAt: now } : item,
      ),
    );
    return;
  }

  await updateDoc(doc(db, 'menuItems', itemId), {
    ...updates,
    updatedAt: now,
  });
}

export async function deleteMenuItem(itemId: string): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    saveDemoMenu(getDemoMenu().filter((item) => item.id !== itemId));
    return;
  }
  await deleteDoc(doc(db, 'menuItems', itemId));
}
