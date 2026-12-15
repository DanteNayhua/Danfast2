import { describe, expect, it } from 'vitest';
import { canTransitionOrder, getAllowedOrderTransitions } from '../../src/utils/orderWorkflow';

describe('orderWorkflow (RN-03)', () => {
  it('permite al cliente cancelar solo cuando el pedido está pendiente', () => {
    expect(canTransitionOrder('pendiente', 'cancelado', 'pickup', 'customer')).toBe(true);
    expect(canTransitionOrder('en_preparacion', 'cancelado', 'pickup', 'customer')).toBe(false);
    expect(canTransitionOrder('pendiente', 'en_preparacion', 'pickup', 'customer')).toBe(false);
  });

  it('fluye correctamente para pickup y delivery en rol admin', () => {
    expect(getAllowedOrderTransitions('en_preparacion', 'pickup', 'admin')).toEqual([
      'listo',
      'cancelado',
    ]);
    expect(getAllowedOrderTransitions('en_preparacion', 'delivery', 'admin')).toEqual([
      'en_camino',
      'cancelado',
    ]);
    expect(canTransitionOrder('listo', 'entregado', 'pickup', 'admin')).toBe(true);
    expect(canTransitionOrder('entregado', 'cancelado', 'delivery', 'admin')).toBe(false);
  });
});
