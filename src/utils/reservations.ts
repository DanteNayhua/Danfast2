import {
  CLOSING_HOUR,
  MAX_PARTY_SIZE,
  MAX_SLOT_CAPACITY,
  MIN_PARTY_SIZE,
  OPENING_HOUR,
} from '../config/constants';
import type { Reservation, ReservationStatus, UserRole } from '../types/domain';

export function generateTimeSlots(): string[] {
  const slots: string[] = [];
  for (let hour = OPENING_HOUR; hour < CLOSING_HOUR; hour += 1) {
    const hh = String(hour).padStart(2, '0');
    slots.push(`${hh}:00`, `${hh}:30`);
  }
  return slots;
}

export function isFutureDateTime(dateStr: string, timeSlot: string, now = new Date()): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr) || !/^\d{2}:\d{2}$/.test(timeSlot)) {
    return false;
  }
  const [year, month, day] = dateStr.split('-').map(Number);
  const [hour, minute] = timeSlot.split(':').map(Number);
  const target = new Date(year, month - 1, day, hour, minute, 0, 0);
  return target.getTime() > now.getTime();
}

export function calculateOccupiedCapacity(
  existingReservations: Pick<Reservation, 'date' | 'timeSlot' | 'partySize' | 'status'>[],
  dateStr: string,
  timeSlot: string,
): number {
  return existingReservations
    .filter(
      (r) =>
        r.date === dateStr &&
        r.timeSlot === timeSlot &&
        (r.status === 'solicitada' || r.status === 'confirmada'),
    )
    .reduce((sum, r) => sum + r.partySize, 0);
}

export function validateReservationRequest(
  params: {
    date: string;
    timeSlot: string;
    partySize: number;
    existingReservations: Pick<Reservation, 'date' | 'timeSlot' | 'partySize' | 'status'>[];
  },
  now = new Date(),
): { valid: boolean; error?: string } {
  const validSlots = generateTimeSlots();
  if (!validSlots.includes(params.timeSlot)) {
    return { valid: false, error: 'Horario fuera de atención (11:00 a 21:30).' };
  }
  if (!isFutureDateTime(params.date, params.timeSlot, now)) {
    return { valid: false, error: 'La fecha y hora de reserva deben ser futuras.' };
  }
  if (
    !Number.isInteger(params.partySize) ||
    params.partySize < MIN_PARTY_SIZE ||
    params.partySize > MAX_PARTY_SIZE
  ) {
    return {
      valid: false,
      error: `El número de comensales debe estar entre ${MIN_PARTY_SIZE} y ${MAX_PARTY_SIZE}.`,
    };
  }
  const occupied = calculateOccupiedCapacity(
    params.existingReservations,
    params.date,
    params.timeSlot,
  );
  if (occupied + params.partySize > MAX_SLOT_CAPACITY) {
    return {
      valid: false,
      error: 'Horario sin cupo suficiente para ese número de comensales.',
    };
  }
  return { valid: true };
}

export function getAllowedReservationTransitions(
  currentStatus: ReservationStatus,
  actorRole: UserRole,
): ReservationStatus[] {
  if (actorRole === 'customer') {
    return currentStatus === 'solicitada' || currentStatus === 'confirmada'
      ? ['cancelada']
      : [];
  }

  switch (currentStatus) {
    case 'solicitada':
      return ['confirmada', 'rechazada'];
    case 'confirmada':
      return ['completada', 'cancelada'];
    case 'rechazada':
    case 'cancelada':
    case 'completada':
      return [];
  }
}
