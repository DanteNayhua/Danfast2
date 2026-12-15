import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { ImagePlus, Pencil, RotateCcw, ShieldAlert, Trash2 } from 'lucide-react';
import {
  getDefaultMenuImage,
  MENU_CATEGORIES,
  ORDER_STATUS_LABELS,
  RESERVATION_STATUS_LABELS,
} from '../config/constants';
import { useAuth } from '../context/AuthContext';
import {
  createMenuItem,
  deleteMenuItem,
  seedMenuIfEmpty,
  subscribeMenuItems,
  updateMenuItem,
} from '../services/menu.service';
import { subscribeAllOrders, updateOrderStatus } from '../services/orders.service';
import {
  subscribeAllReservations,
  updateReservationStatus,
} from '../services/reservations.service';
import type { MenuCategory, MenuItem, Order, Reservation } from '../types/domain';
import { formatCurrency } from '../utils/format';
import { readAndOptimizeImageFile } from '../utils/imageFile';
import { getAllowedOrderTransitions } from '../utils/orderWorkflow';
import { getAllowedReservationTransitions } from '../utils/reservations';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';

export function AdminPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<'orders' | 'reservations' | 'menu'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);

  const formRef = useRef<HTMLFormElement | null>(null);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPrice, setNewPrice] = useState('7.50');
  const [newCat, setNewCat] = useState<MenuCategory>('burgers');
  const [newImageUrl, setNewImageUrl] = useState('');
  const [selectedFileName, setSelectedFileName] = useState('');
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [menuError, setMenuError] = useState<string | null>(null);
  const [isSavingDish, setIsSavingDish] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (user?.role !== 'admin') return;
    const u1 = subscribeAllOrders(setOrders);
    const u2 = subscribeAllReservations(setReservations);
    const u3 = subscribeMenuItems(setMenu);
    return () => {
      u1();
      u2();
      u3();
    };
  }, [user]);

  if (!user || user.role !== 'admin') {
    return (
      <EmptyState
        icon={<ShieldAlert className="h-6 w-6" />}
        title="Acceso restringido"
        description="Esta sección es exclusiva para administradores del restaurante."
        ctaLabel="Volver al menú"
        ctaTo="/"
      />
    );
  }

  const defaultCategoryImage = getDefaultMenuImage(newCat);
  const previewImageSrc = newImageUrl || defaultCategoryImage;

  const resetDishForm = () => {
    setEditingItemId(null);
    setNewName('');
    setNewDesc('');
    setNewPrice('7.50');
    setNewCat('burgers');
    setNewImageUrl('');
    setSelectedFileName('');
    setMenuError(null);
  };

  const handleSelectImageFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setMenuError(null);
    setIsProcessingImage(true);
    try {
      const dataUrl = await readAndOptimizeImageFile(file);
      setNewImageUrl(dataUrl);
      setSelectedFileName(file.name);
    } catch (err) {
      setMenuError(err instanceof Error ? err.message : 'No se pudo cargar la imagen.');
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleStartEditDish = (item: MenuItem) => {
    setEditingItemId(item.id);
    setNewName(item.name);
    setNewDesc(item.description);
    setNewPrice(String(item.price));
    setNewCat(item.category);
    const isDefaultCategoryImg = item.imageUrl === getDefaultMenuImage(item.category);
    setNewImageUrl(isDefaultCategoryImg ? '' : item.imageUrl);
    setSelectedFileName('');
    setMenuError(null);
    if (typeof formRef.current?.scrollIntoView === 'function') {
      formRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handleSubmitDish = async (e: FormEvent) => {
    e.preventDefault();
    setMenuError(null);
    const parsedPrice = Number(newPrice);
    if (!newName.trim() || !Number.isFinite(parsedPrice) || parsedPrice <= 0) return;

    const payload = {
      name: newName.trim(),
      description: newDesc.trim() || 'Preparado al momento con ingredientes frescos.',
      price: parsedPrice,
      category: newCat,
      imageUrl: newImageUrl || defaultCategoryImage,
    };

    setIsSavingDish(true);
    try {
      if (editingItemId) {
        await updateMenuItem(editingItemId, payload);
      } else {
        await createMenuItem({
          ...payload,
          available: true,
          featured: false,
        });
      }
      resetDishForm();
    } catch (err) {
      setMenuError(
        err instanceof Error
          ? err.message
          : editingItemId
            ? 'No se pudo actualizar el platillo.'
            : 'No se pudo crear el platillo.',
      );
    } finally {
      setIsSavingDish(false);
    }
  };

  const handleDeleteDish = async (item: MenuItem) => {
    const confirmed = window.confirm(
      `¿Eliminar "${item.name}" del menú? Esta acción no se puede deshacer.`,
    );
    if (!confirmed) return;

    setMenuError(null);
    setDeletingId(item.id);
    try {
      await deleteMenuItem(item.id);
      if (editingItemId === item.id) {
        resetDishForm();
      }
    } catch (err) {
      setMenuError(err instanceof Error ? err.message : 'No se pudo eliminar el platillo.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-4 pb-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-xl font-extrabold text-white">Panel Danfast</h1>
        <button
          type="button"
          onClick={() => void seedMenuIfEmpty()}
          className="rounded-xl border border-zinc-700 bg-[#18181B] px-3 py-1.5 text-xs font-bold text-zinc-100 hover:border-orange-500/50"
        >
          Cargar menú base
        </button>
      </div>

      <div className="grid grid-cols-3 rounded-xl border border-zinc-800 bg-[#18181B] p-1">
        {(
          [
            ['orders', `Pedidos (${orders.length})`],
            ['reservations', `Reservas (${reservations.length})`],
            ['menu', `Menú (${menu.length})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`min-h-[38px] rounded-lg text-xs font-bold transition ${
              tab === key
                ? 'bg-[#F97316] text-[#09090B] shadow-2xs'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'orders' && (
        <div className="space-y-3">
          {orders.map((order) => {
            const transitions = getAllowedOrderTransitions(
              order.status,
              order.type,
              'admin',
            );
            return (
              <div
                key={order.id}
                className="rounded-2xl border border-zinc-800 bg-[#18181B] p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-extrabold text-white">
                    {order.orderCode} · {order.customerName}
                  </span>
                  <Badge tone="primary">{ORDER_STATUS_LABELS[order.status]}</Badge>
                </div>
                <p className="mt-1 text-xs text-zinc-400">
                  {order.type.toUpperCase()} · {order.customerPhone} ·{' '}
                  {formatCurrency(order.total)}
                </p>
                {transitions.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {transitions.map((next) => (
                      <button
                        key={next}
                        type="button"
                        onClick={() =>
                          void updateOrderStatus({
                            order,
                            nextStatus: next,
                            actorRole: 'admin',
                          })
                        }
                        className="min-h-[36px] rounded-xl bg-[#F97316] px-3 text-xs font-extrabold text-[#09090B] hover:bg-[#EA580C]"
                      >
                        Pasar a {ORDER_STATUS_LABELS[next]}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {tab === 'reservations' && (
        <div className="space-y-3">
          {reservations.map((res) => {
            const transitions = getAllowedReservationTransitions(res.status, 'admin');
            return (
              <div
                key={res.id}
                className="rounded-2xl border border-zinc-800 bg-[#18181B] p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-extrabold text-white">
                    {res.date} {res.timeSlot} · {res.customerName}
                  </span>
                  <Badge tone="amber">{RESERVATION_STATUS_LABELS[res.status]}</Badge>
                </div>
                <p className="mt-1 text-xs text-zinc-400">
                  {res.partySize} personas · Tel: {res.customerPhone}
                </p>
                {transitions.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {transitions.map((next) => (
                      <button
                        key={next}
                        type="button"
                        onClick={() =>
                          void updateReservationStatus({
                            reservation: res,
                            nextStatus: next,
                            actorRole: 'admin',
                          })
                        }
                        className="min-h-[36px] rounded-xl bg-[#F97316] px-3 text-xs font-extrabold text-[#09090B] hover:bg-[#EA580C]"
                      >
                        {RESERVATION_STATUS_LABELS[next]}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {tab === 'menu' && (
        <div className="space-y-4">
          <form
            ref={formRef}
            onSubmit={handleSubmitDish}
            className="space-y-2.5 rounded-2xl border border-zinc-800 bg-[#18181B] p-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-white">
                {editingItemId ? 'Editar platillo' : 'Nuevo platillo'}
              </h2>
              {editingItemId && (
                <button
                  type="button"
                  onClick={resetDishForm}
                  className="text-xs font-bold text-[#FB923C] hover:text-[#F97316]"
                >
                  Cancelar edición
                </button>
              )}
            </div>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Nombre del platillo"
              className="min-h-[42px] w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 text-sm text-white placeholder:text-zinc-500 focus:border-[#F97316] focus:outline-none"
            />
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Descripción breve"
              className="min-h-[42px] w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 text-sm text-white placeholder:text-zinc-500 focus:border-[#F97316] focus:outline-none"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                step="0.1"
                min="0.5"
                required
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="min-h-[42px] rounded-xl border border-zinc-700 bg-zinc-900 px-3 text-sm text-white focus:border-[#F97316] focus:outline-none"
              />
              <select
                value={newCat}
                onChange={(e) => setNewCat(e.target.value as MenuCategory)}
                className="min-h-[42px] rounded-xl border border-zinc-700 bg-zinc-900 px-3 text-sm text-white focus:border-[#F97316] focus:outline-none"
              >
                {MENU_CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900 p-2.5">
              <img
                src={previewImageSrc}
                alt="Vista previa del platillo"
                onError={(e) => {
                  e.currentTarget.src = defaultCategoryImage;
                }}
                className="h-14 w-14 shrink-0 rounded-lg border border-zinc-700 bg-[#09090B] object-cover"
              />
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <label
                    htmlFor="dish-image-file"
                    className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-700 bg-[#18181B] px-3 text-xs font-bold text-zinc-100 transition hover:border-[#F97316] hover:text-[#FB923C]"
                  >
                    <ImagePlus className="h-3.5 w-3.5" />
                    {isProcessingImage
                      ? 'Procesando...'
                      : newImageUrl
                        ? 'Cambiar imagen'
                        : 'Seleccionar imagen'}
                  </label>
                  <input
                    id="dish-image-file"
                    type="file"
                    accept="image/*"
                    disabled={isProcessingImage}
                    onChange={(e) => void handleSelectImageFile(e)}
                    className="sr-only"
                  />
                  {newImageUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setNewImageUrl('');
                        setSelectedFileName('');
                        setMenuError(null);
                      }}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-xl px-2 text-xs font-semibold text-zinc-400 hover:text-white"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Usar SVG por defecto
                    </button>
                  )}
                </div>
                <p className="truncate text-[11px] text-zinc-400">
                  {selectedFileName
                    ? `Imagen seleccionada: ${selectedFileName}`
                    : newImageUrl
                      ? 'Imagen personalizada lista.'
                      : 'Opcional. Si no eliges archivo, se usa el SVG de la categoría.'}
                </p>
              </div>
            </div>
            {menuError && (
              <p
                role="alert"
                className="rounded-xl border border-red-500/30 bg-red-500/15 px-3 py-2 text-xs font-medium text-red-300"
              >
                {menuError}
              </p>
            )}
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={isSavingDish || isProcessingImage}
                className="min-h-[42px] flex-1 rounded-xl bg-[#F97316] text-xs font-extrabold text-[#09090B] transition hover:bg-[#EA580C] disabled:opacity-60"
              >
                {isSavingDish
                  ? 'Guardando...'
                  : editingItemId
                    ? 'Guardar cambios'
                    : 'Crear platillo'}
              </button>
              {editingItemId && (
                <button
                  type="button"
                  onClick={resetDishForm}
                  className="min-h-[42px] rounded-xl border border-zinc-700 bg-zinc-900 px-4 text-xs font-bold text-zinc-100"
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>

          <div className="space-y-2">
            {menu.map((item) => (
              <div
                key={item.id}
                className={`flex flex-col gap-2.5 rounded-2xl border bg-[#18181B] p-3 sm:flex-row sm:items-center sm:justify-between ${
                  editingItemId === item.id ? 'border-[#F97316]' : 'border-zinc-800'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <img
                    src={item.imageUrl || getDefaultMenuImage(item.category)}
                    alt={item.name}
                    onError={(e) => {
                      e.currentTarget.src = getDefaultMenuImage(item.category);
                    }}
                    className="h-11 w-11 shrink-0 rounded-xl border border-zinc-700 object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-bold text-white">
                      {item.name}
                    </p>
                    <p className="text-xs text-[#FB923C]">{formatCurrency(item.price)}</p>
                  </div>
                </div>
                <div className="flex flex-wrap shrink-0 items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      void updateMenuItem(item.id, { available: !item.available })
                    }
                    className={`min-h-[36px] rounded-xl px-3 text-xs font-bold ${
                      item.available
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'bg-red-500/15 text-red-300'
                    }`}
                  >
                    {item.available ? 'Disponible' : 'Agotado'}
                  </button>
                  <button
                    type="button"
                    aria-label={`Editar ${item.name}`}
                    onClick={() => handleStartEditDish(item)}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-zinc-700 bg-zinc-900 px-2.5 text-xs font-bold text-zinc-100 transition hover:border-orange-500/50"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Editar
                  </button>
                  <button
                    type="button"
                    disabled={deletingId === item.id}
                    aria-label={`Eliminar ${item.name}`}
                    onClick={() => void handleDeleteDish(item)}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-red-500/40 bg-red-500/10 px-2.5 text-xs font-bold text-red-300 transition hover:bg-red-500/20 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
