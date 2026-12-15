import {
  addDoc,
  collection,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { isFirebaseConfigured } from '../config/env';
import type { Reservation, ReservationStatus, UserRole } from '../types/domain';
import {
  getAllowedReservationTransitions,
  validateReservationRequest,
} from '../utils/reservations';
import { validatePhone } from '../utils/validation';
import {
  DEMO_KEYS,
  getDemoReservations,
  saveDemoReservations,
  subscribeDemoKey,
} from './localDemoStore';

function mapReservationDoc(id: string, data: Record<string, unknown>): Reservation {
  return {
    id,
    userId: String(data.userId ?? ''),
    customerName: String(data.customerName ?? ''),
    customerPhone: String(data.customerPhone ?? ''),
    date: String(data.date ?? ''),
    timeSlot: String(data.timeSlot ?? ''),
    partySize: Number(data.partySize ?? 1),
    notes: data.notes ? String(data.notes) : undefined,
    status: (data.status as ReservationStatus) ?? 'solicitada',
    createdAt: String(data.createdAt ?? ''),
    updatedAt: String(data.updatedAt ?? ''),
  };
}

export function subscribeUserReservations(
  userId: string,
  callback: (items: Reservation[]) => void,
): () => void {
  if (!isFirebaseConfigured || !db) {
    const emit = () =>
      callback(
        getDemoReservations()
          .filter((r) => r.userId === userId)
          .sort((a, b) => b.date.localeCompare(a.date)),
      );
    emit();
    return subscribeDemoKey(DEMO_KEYS.reservations, emit);
  }

  const q = query(
    collection(db, 'reservations'),
    where('userId', '==', userId),
    orderBy('date', 'desc'),
  );
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => mapReservationDoc(d.id, d.data())));
  });
}

export function subscribeAllReservations(
  callback: (items: Reservation[]) => void,
): () => void {
  if (!isFirebaseConfigured || !db) {
    const emit = () =>
      callback(
        [...getDemoReservations()].sort((a, b) => a.date.localeCompare(b.date)),
      );
    emit();
    return subscribeDemoKey(DEMO_KEYS.reservations, emit);
  }

  const q = query(collection(db, 'reservations'), orderBy('date', 'asc'));
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => mapReservationDoc(d.id, d.data())));
  });
}

export async function createReservation(params: {
  userId: string;
  customerName: string;
  customerPhone: string;
  date: string;
  timeSlot: string;
  partySize: number;
  notes?: string;
}): Promise<Reservation> {
  if (!validatePhone(params.customerPhone)) {
    throw new Error('Ingresa un teléfono de contacto válido (7 a 15 dígitos).');
  }

  let sameSlot: Pick<Reservation, 'date' | 'timeSlot' | 'partySize' | 'status'>[] = [];
  if (!isFirebaseConfigured || !db) {
    sameSlot = getDemoReservations();
  } else {
    const q = query(
      collection(db, 'reservations'),
      where('date', '==', params.date),
      where('timeSlot', '==', params.timeSlot),
    );
    const snap = await getDocs(q);
    sameSlot = snap.docs.map((d) => mapReservationDoc(d.id, d.data()));
  }

  const validation = validateReservationRequest({
    date: params.date,
    timeSlot: params.timeSlot,
    partySize: params.partySize,
    existingReservations: sameSlot,
  });
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const now = new Date().toISOString();
  const payload: Omit<Reservation, 'id'> = {
    userId: params.userId,
    customerName: params.customerName,
    customerPhone: params.customerPhone.trim(),
    date: params.date,
    timeSlot: params.timeSlot,
    partySize: params.partySize,
    ...(params.notes?.trim() ? { notes: params.notes.trim() } : {}),
    status: 'solicitada',
    createdAt: now,
    updatedAt: now,
  };

  if (!isFirebaseConfigured || !db) {
    const created: Reservation = { ...payload, id: `res-${Date.now()}` };
    saveDemoReservations([created, ...getDemoReservations()]);
    return created;
  }

  const ref = await addDoc(collection(db, 'reservations'), payload);
  return { ...payload, id: ref.id };
}

export async function updateReservationStatus(params: {
  reservation: Reservation;
  nextStatus: ReservationStatus;
  actorRole: UserRole;
}): Promise<void> {
  const allowed = getAllowedReservationTransitions(
    params.reservation.status,
    params.actorRole,
  );
  if (!allowed.includes(params.nextStatus)) {
    throw new Error('Transición de estado no permitida para esta reservación.');
  }

  const now = new Date().toISOString();
  if (!isFirebaseConfigured || !db) {
    saveDemoReservations(
      getDemoReservations().map((r) =>
        r.id === params.reservation.id
          ? { ...r, status: params.nextStatus, updatedAt: now }
          : r,
      ),
    );
    return;
  }

  await updateDoc(doc(db, 'reservations', params.reservation.id), {
    status: params.nextStatus,
    updatedAt: now,
  });
}
