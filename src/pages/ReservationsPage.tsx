import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { CalendarClock, Users } from 'lucide-react';
import {
  MAX_PARTY_SIZE,
  MIN_PARTY_SIZE,
  RESERVATION_STATUS_LABELS,
} from '../config/constants';
import { useAuth } from '../context/AuthContext';
import {
  createReservation,
  subscribeUserReservations,
  updateReservationStatus,
} from '../services/reservations.service';
import type { Reservation, ReservationStatus } from '../types/domain';
import { getTodayDateInput } from '../utils/format';
import { generateTimeSlots } from '../utils/reservations';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';

function reservationTone(status: ReservationStatus) {
  switch (status) {
    case 'solicitada':
      return 'amber';
    case 'confirmada':
    case 'completada':
      return 'success';
    case 'rechazada':
    case 'cancelada':
      return 'danger';
  }
}

export function ReservationsPage() {
  const { user } = useAuth();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const timeSlots = useMemo(() => generateTimeSlots(), []);

  const [date, setDate] = useState(getTodayDateInput);
  const [timeSlot, setTimeSlot] = useState(timeSlots[4] ?? '13:00');
  const [partySize, setPartySize] = useState(2);
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!user) {
      setReservations([]);
      return;
    }
    return subscribeUserReservations(user.uid, setReservations);
  }, [user]);

  if (!user) {
    return (
      <EmptyState
        icon={<CalendarClock className="h-6 w-6" />}
        title="Inicia sesión para reservar mesa"
        description="Reserva en segundos y recibe confirmación desde tu cuenta Danfast."
        ctaLabel="Iniciar sesión"
        ctaTo="/auth"
      />
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setIsSubmitting(true);
    try {
      await createReservation({
        userId: user.uid,
        customerName: user.displayName,
        customerPhone: phone,
        date,
        timeSlot,
        partySize,
        notes,
      });
      setNotes('');
      setSuccess('Reservación solicitada. Te confirmaremos pronto.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo crear la reservación.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = async (reservation: Reservation) => {
    setError(null);
    try {
      await updateReservationStatus({
        reservation,
        nextStatus: 'cancelada',
        actorRole: 'customer',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cancelar la reserva.');
    }
  };

  return (
    <div className="space-y-5 pb-6">
      <div>
        <h1 className="font-display text-xl font-extrabold text-white">Reserva tu Mesa</h1>
        <p className="text-xs text-zinc-400">
          Horario operativo de 11:00 a 21:30 · Hasta {MAX_PARTY_SIZE} comensales por reserva.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-3 rounded-2xl border border-zinc-800 bg-[#18181B] p-4"
      >
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="res-date" className="block text-xs font-bold text-zinc-400">
              Fecha
            </label>
            <input
              id="res-date"
              type="date"
              required
              min={getTodayDateInput()}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 text-sm text-white focus:border-[#F97316] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="res-time" className="block text-xs font-bold text-zinc-400">
              Horario
            </label>
            <select
              id="res-time"
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 text-sm text-white focus:border-[#F97316] focus:outline-none"
            >
              {timeSlots.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="res-party" className="block text-xs font-bold text-zinc-400">
              Comensales
            </label>
            <input
              id="res-party"
              type="number"
              required
              min={MIN_PARTY_SIZE}
              max={MAX_PARTY_SIZE}
              value={partySize}
              onChange={(e) => setPartySize(Number(e.target.value))}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 text-sm text-white focus:border-[#F97316] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="res-phone" className="block text-xs font-bold text-zinc-400">
              Teléfono
            </label>
            <input
              id="res-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Ej. 5512345678"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 text-sm text-white placeholder:text-zinc-500 focus:border-[#F97316] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="res-notes" className="block text-xs font-bold text-zinc-400">
            Preferencia o notas (opcional)
          </label>
          <input
            id="res-notes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ej. mesa cerca de ventana, silla de bebé"
            maxLength={120}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 text-sm text-white placeholder:text-zinc-500 focus:border-[#F97316] focus:outline-none"
          />
        </div>

        {error && (
          <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/15 px-3 py-2 text-xs font-semibold text-red-300">
            {error}
          </p>
        )}
        {success && (
          <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-300">
            {success}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="min-h-[46px] w-full rounded-xl bg-[#F97316] text-sm font-extrabold text-[#09090B] transition hover:bg-[#EA580C] disabled:opacity-60"
        >
          {isSubmitting ? 'Reservando...' : 'Solicitar reservación'}
        </button>
      </form>

      <section className="space-y-2.5">
        <h2 className="font-display text-base font-bold text-white">Mis Reservaciones</h2>
        {reservations.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-zinc-800 bg-[#18181B] p-4 text-center text-xs text-zinc-400">
            No tienes reservaciones registradas todavía.
          </p>
        ) : (
          reservations.map((res) => (
            <article
              key={res.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-800 bg-[#18181B] p-4"
            >
              <div>
                <p className="font-display text-sm font-bold text-white">
                  {res.date} · {res.timeSlot}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-zinc-400">
                  <Users className="h-3.5 w-3.5 text-[#F97316]" /> {res.partySize} personas
                  {res.notes ? ` · ${res.notes}` : ''}
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <Badge tone={reservationTone(res.status)}>
                  {RESERVATION_STATUS_LABELS[res.status]}
                </Badge>
                {(res.status === 'solicitada' || res.status === 'confirmada') && (
                  <button
                    type="button"
                    onClick={() => handleCancel(res)}
                    className="text-xs font-bold text-red-400 hover:underline"
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
