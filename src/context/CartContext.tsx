import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { MAX_ITEM_QUANTITY } from '../config/constants';
import type { CartItem, MenuItem } from '../types/domain';

const CART_STORAGE_KEY = 'danfast_cart_v1';

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  addItem: (item: MenuItem, quantity: number, notes?: string) => void;
  updateQuantity: (itemId: string, notes: string, quantity: number) => void;
  removeItem: (itemId: string, notes: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (item: MenuItem, quantity: number, notes = '') => {
    if (!item.available) return;
    const cleanNotes = notes.trim();
    const safeQty = Math.min(Math.max(1, quantity), MAX_ITEM_QUANTITY);

    setItems((prev) => {
      const idx = prev.findIndex(
        (entry) => entry.item.id === item.id && entry.notes === cleanNotes,
      );
      if (idx === -1) {
        return [...prev, { item, quantity: safeQty, notes: cleanNotes }];
      }
      const next = [...prev];
      const combined = Math.min(next[idx].quantity + safeQty, MAX_ITEM_QUANTITY);
      next[idx] = { ...next[idx], item, quantity: combined };
      return next;
    });
  };

  const updateQuantity = (itemId: string, notes: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(itemId, notes);
      return;
    }
    const safeQty = Math.min(quantity, MAX_ITEM_QUANTITY);
    setItems((prev) =>
      prev.map((entry) =>
        entry.item.id === itemId && entry.notes === notes
          ? { ...entry, quantity: safeQty }
          : entry,
      ),
    );
  };

  const removeItem = (itemId: string, notes: string) => {
    setItems((prev) =>
      prev.filter((entry) => !(entry.item.id === itemId && entry.notes === notes)),
    );
  };

  const clearCart = () => setItems([]);

  const summary = useMemo(() => {
    return items.reduce(
      (acc, entry) => ({
        totalItems: acc.totalItems + entry.quantity,
        subtotal: acc.subtotal + entry.item.price * entry.quantity,
      }),
      { totalItems: 0, subtotal: 0 },
    );
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems: summary.totalItems,
        subtotal: summary.subtotal,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart debe usarse dentro de CartProvider.');
  }
  return ctx;
}
