import { describe, expect, it } from 'vitest';
import { DELIVERY_FEE } from '../../src/config/constants';
import type { CartItem, MenuItem } from '../../src/types/domain';
import { buildOrderLineItems, calculateOrderTotals } from '../../src/utils/pricing';

const sampleBurger: MenuItem = {
  id: 'burger-1',
  name: 'Danfast Classic',
  description: 'Doble carne smash con queso cheddar',
  price: 8.5,
  category: 'burgers',
  imageUrl: '/burger.svg',
  available: true,
  featured: true,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
};

describe('pricing utils (RN-02, RN-04, RN-05)', () => {
  it('calcula totales exactos en modalidad pickup sin costo de envío', () => {
    const cart: CartItem[] = [{ item: sampleBurger, quantity: 2, notes: 'sin cebolla' }];
    const lines = buildOrderLineItems(cart);
    const totals = calculateOrderTotals(lines, 'pickup');

    expect(lines[0].subtotal).toBe(17);
    expect(lines[0].notes).toBe('sin cebolla');
    expect(totals).toEqual({ subtotal: 17, deliveryFee: 0, total: 17 });
  });

  it('suma tarifa de envío fija en modalidad delivery', () => {
    const cart: CartItem[] = [{ item: sampleBurger, quantity: 1, notes: '' }];
    const lines = buildOrderLineItems(cart);
    const totals = calculateOrderTotals(lines, 'delivery');

    expect(totals).toEqual({
      subtotal: 8.5,
      deliveryFee: DELIVERY_FEE,
      total: 8.5 + DELIVERY_FEE,
    });
  });

  it('rechaza platillos agotados o cantidades fuera de rango', () => {
    const soldOut: MenuItem = { ...sampleBurger, available: false };
    expect(() =>
      buildOrderLineItems([{ item: soldOut, quantity: 1, notes: '' }]),
    ).toThrow(/agotado/i);

    expect(() =>
      buildOrderLineItems([{ item: sampleBurger, quantity: 21, notes: '' }]),
    ).toThrow(/entre 1 y 20/i);
  });
});
