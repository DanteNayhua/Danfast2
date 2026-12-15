import { useEffect, useMemo, useState } from 'react';
import { Flame, Plus, Search, UtensilsCrossed } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MENU_CATEGORIES } from '../config/constants';
import { useCart } from '../context/CartContext';
import { subscribeMenuItems } from '../services/menu.service';
import type { MenuCategory, MenuItem } from '../types/domain';
import { formatCurrency } from '../utils/format';
import { MenuItemModal } from '../components/menu/MenuItemModal';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';

export function MenuPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [category, setCategory] = useState<MenuCategory | 'all'>('all');
  const [search, setSearch] = useState('');
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const { addItem, totalItems, subtotal } = useCart();

  useEffect(() => {
    return subscribeMenuItems(setItems);
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchesCategory = category === 'all' || item.category === category;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [items, category, search]);

  return (
    <div className="space-y-4 pb-6">
      <section className="rounded-3xl border border-orange-500/30 bg-gradient-to-br from-[#18181B] via-[#1C120B] to-[#2B1608] p-5 text-white shadow-sm">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/30 bg-orange-500/15 px-3 py-1 text-xs font-bold text-[#FB923C]">
          <Flame className="h-3.5 w-3.5 text-[#F97316]" />
          Pide rápido, disfruta al instante
        </div>
        <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-white">
          ¿Qué se te antoja hoy?
        </h1>
        <p className="mt-1 text-sm text-zinc-300">
          Ordena para recoger o a domicilio, o reserva tu mesa en segundos.
        </p>
      </section>

      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar burgers, combos, papas..."
          aria-label="Buscar platillos"
          className="min-h-[46px] w-full rounded-2xl border border-zinc-800 bg-[#18181B] pr-4 pl-10 text-sm text-white placeholder:text-zinc-500 shadow-2xs focus:border-[#F97316] focus:outline-none"
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {MENU_CATEGORIES.map((cat) => {
          const active = cat.id === category;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`min-h-[40px] shrink-0 rounded-full px-4 text-xs font-bold transition ${
                active
                  ? 'bg-[#F97316] text-[#09090B]'
                  : 'border border-zinc-800 bg-[#18181B] text-zinc-300 hover:border-orange-500/50'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<UtensilsCrossed className="h-6 w-6" />}
          title="Sin platillos coincidentes"
          description="Prueba limpiando el filtro o buscando otro platillo en el menú."
        />
      ) : (
        <div className="grid gap-3">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="flex gap-3 rounded-2xl border border-zinc-800 bg-[#18181B] p-3 shadow-2xs"
            >
              <button
                type="button"
                onClick={() => setSelectedItem(item)}
                className="shrink-0 overflow-hidden rounded-xl border border-zinc-800"
              >
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="h-24 w-24 object-cover"
                />
              </button>

              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedItem(item)}
                      className="text-left font-display text-sm font-bold text-white hover:text-[#FB923C]"
                    >
                      {item.name}
                    </button>
                    {!item.available ? (
                      <Badge tone="danger">Agotado</Badge>
                    ) : item.featured ? (
                      <Badge tone="primary">Top</Badge>
                    ) : null}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-zinc-400">
                    {item.description}
                  </p>
                </div>

                <div className="mt-2 flex items-center justify-between">
                  <span className="font-display text-base font-extrabold text-[#FB923C]">
                    {formatCurrency(item.price)}
                  </span>
                  <button
                    type="button"
                    disabled={!item.available}
                    aria-label={`Agregar ${item.name}`}
                    onClick={() => addItem(item, 1)}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-[#F97316] px-3 text-xs font-extrabold text-[#09090B] transition hover:bg-[#EA580C] disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500"
                  >
                    <Plus className="h-4 w-4" />
                    Agregar
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {totalItems > 0 && (
        <Link
          to="/carrito"
          className="fixed inset-x-4 bottom-18 z-20 mx-auto flex min-h-[48px] max-w-md items-center justify-between rounded-2xl bg-[#F97316] px-4 text-sm font-extrabold text-[#09090B] shadow-lg shadow-orange-950/50"
        >
          <span>
            Ver carrito ({totalItems} {totalItems === 1 ? 'ítem' : 'ítems'})
          </span>
          <span className="rounded-lg bg-[#09090B] px-2.5 py-1 text-xs font-extrabold text-[#FB923C]">
            {formatCurrency(subtotal)}
          </span>
        </Link>
      )}

      {selectedItem && (
        <MenuItemModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          onAdd={addItem}
        />
      )}
    </div>
  );
}
