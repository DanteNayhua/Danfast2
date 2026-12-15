import { useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { MAX_ITEM_QUANTITY } from '../../config/constants';
import type { MenuItem } from '../../types/domain';
import { formatCurrency } from '../../utils/format';

export function MenuItemModal({
  item,
  onClose,
  onAdd,
}: {
  item: MenuItem;
  onClose: () => void;
  onAdd: (item: MenuItem, quantity: number, notes: string) => void;
}) {
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.name}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
    >
      <div className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-xl sm:rounded-3xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-extrabold text-[#18181B]">
              {item.name}
            </h2>
            <p className="mt-1 text-sm text-[#52525B]">{item.description}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalle"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <img
          src={item.imageUrl}
          alt={item.name}
          className="mt-4 h-44 w-full rounded-2xl object-cover"
        />

        <div className="mt-4">
          <label htmlFor="item-notes" className="block text-xs font-semibold text-[#52525B]">
            Notas de preparación (opcional)
          </label>
          <input
            id="item-notes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ej. sin cebolla, extra salsa..."
            maxLength={120}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-zinc-300 px-3 text-sm focus:border-[#E11D48] focus:outline-none"
          />
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <div className="flex items-center rounded-xl border border-zinc-200 bg-zinc-50 p-1">
            <button
              type="button"
              aria-label="Disminuir cantidad"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-zinc-700 hover:bg-white"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="min-w-[32px] text-center text-sm font-bold">{quantity}</span>
            <button
              type="button"
              aria-label="Aumentar cantidad"
              onClick={() => setQuantity((q) => Math.min(MAX_ITEM_QUANTITY, q + 1))}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-zinc-700 hover:bg-white"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            disabled={!item.available}
            onClick={() => {
              onAdd(item, quantity, notes);
              onClose();
            }}
            className="inline-flex min-h-[46px] flex-1 items-center justify-center rounded-xl bg-[#E11D48] px-4 text-sm font-bold text-white transition hover:bg-[#BE123C] disabled:cursor-not-allowed disabled:bg-zinc-300"
          >
            {item.available
              ? `Agregar · ${formatCurrency(item.price * quantity)}`
              : 'Agotado'}
          </button>
        </div>
      </div>
    </div>
  );
}
