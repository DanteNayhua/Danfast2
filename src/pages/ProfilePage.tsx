import { useState, type FormEvent } from 'react';
import { LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';

export function ProfilePage() {
  const { user, updateProfile, logout } = useAuth();
  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [defaultAddress, setDefaultAddress] = useState(user?.defaultAddress ?? '');
  const [saved, setSaved] = useState(false);

  if (!user) {
    return (
      <EmptyState
        icon={<User className="h-6 w-6" />}
        title="Accede a tu perfil Danfast"
        description="Guarda tu teléfono y dirección para ordenar en un toque."
        ctaLabel="Iniciar sesión"
        ctaTo="/auth"
      />
    );
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaved(false);
    await updateProfile({ displayName, phone, defaultAddress });
    setSaved(true);
  };

  return (
    <div className="space-y-4 pb-6">
      <div className="flex items-center justify-between rounded-2xl border border-zinc-200 bg-white p-4">
        <div>
          <h1 className="font-display text-lg font-extrabold">{user.displayName}</h1>
          <p className="text-xs text-[#52525B]">{user.email}</p>
        </div>
        <Badge tone={user.role === 'admin' ? 'amber' : 'primary'}>
          {user.role === 'admin' ? 'Administrador' : 'Cliente'}
        </Badge>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4"
      >
        <div>
          <label htmlFor="prof-name" className="block text-xs font-bold text-[#52525B]">
            Nombre
          </label>
          <input
            id="prof-name"
            type="text"
            required
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-zinc-300 px-3 text-sm focus:border-[#E11D48] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="prof-phone" className="block text-xs font-bold text-[#52525B]">
            Teléfono predeterminado
          </label>
          <input
            id="prof-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-zinc-300 px-3 text-sm focus:border-[#E11D48] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="prof-addr" className="block text-xs font-bold text-[#52525B]">
            Dirección predeterminada
          </label>
          <textarea
            id="prof-addr"
            rows={2}
            value={defaultAddress}
            onChange={(e) => setDefaultAddress(e.target.value)}
            className="mt-1 w-full rounded-xl border border-zinc-300 p-3 text-sm focus:border-[#E11D48] focus:outline-none"
          />
        </div>

        {saved && (
          <p className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
            Perfil actualizado correctamente.
          </p>
        )}

        <button
          type="submit"
          className="min-h-[44px] w-full rounded-xl bg-[#18181B] text-sm font-bold text-white hover:bg-zinc-800"
        >
          Guardar cambios
        </button>
      </form>

      <button
        type="button"
        onClick={() => void logout()}
        className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-white text-sm font-bold text-red-700 hover:bg-red-50"
      >
        <LogOut className="h-4 w-4" />
        Cerrar sesión
      </button>
    </div>
  );
}
