import { describe, expect, it } from 'vitest';
import {
  calculateOccupiedCapacity,
  generateTimeSlots,
  validateReservationRequest,
} from '../../src/utils/reservations';

describe('reservations utils (RN-06, RN-07)', () => {
  const fixedNow = new Date(2026, 11, 14, 10, 0, 0);

  it('genera bloques de 30 minutos entre 11:00 y 21:30', () => {
    const slots = generateTimeSlots();
    expect(slots[0]).toBe('11:00');
    expect(slots[slots.length - 1]).toBe('21:30');
    expect(slots).toHaveLength(22);
  });

  it('rechaza fechas pasadas o grupos mayores a 10 personas', () => {
    const pastResult = validateReservationRequest(
      {
        date: '2026-12-13',
        timeSlot: '14:00',
        partySize: 4,
        existingReservations: [],
      },
      fixedNow,
    );
    expect(pastResult.valid).toBe(false);

    const groupResult = validateReservationRequest(
      {
        date: '2026-12-15',
        timeSlot: '14:00',
        partySize: 11,
        existingReservations: [],
      },
      fixedNow,
    );
    expect(groupResult.valid).toBe(false);
  });

  it('controla el aforo máximo de 40 comensales por bloque', () => {
    const existing = [
      { date: '2026-12-15', timeSlot: '19:00', partySize: 35, status: 'confirmada' as const },
      { date: '2026-12-15', timeSlot: '19:00', partySize: 10, status: 'cancelada' as const },
    ];
    expect(calculateOccupiedCapacity(existing, '2026-12-15', '19:00')).toBe(35);

    const validResult = validateReservationRequest(
      {
        date: '2026-12-15',
        timeSlot: '19:00',
        partySize: 5,
        existingReservations: existing,
      },
      fixedNow,
    );
    expect(validResult.valid).toBe(true);

    const fullResult = validateReservationRequest(
      {
        date: '2026-12-15',
        timeSlot: '19:00',
        partySize: 6,
        existingReservations: existing,
      },
      fixedNow,
    );
    expect(fullResult.valid).toBe(false);
  });
});
