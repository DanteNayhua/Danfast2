import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function AuthPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login, register, loginGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register({ email, password, displayName });
      }
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error de autenticación.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      await loginGoogle();
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo iniciar con Google.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 pb-6">
      <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xs">
        <h1 className="font-display text-xl font-extrabold">
          {mode === 'login' ? 'Bienvenido a Danfast' : 'Crea tu cuenta Danfast'}
        </h1>
        <p className="mt-1 text-xs text-[#52525B]">
          Ordena rápido y administra tus reservaciones en tiempo real.
        </p>

        <div className="mt-4 grid grid-cols-2 rounded-xl bg-zinc-100 p-1">
          {(['login', 'register'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setMode(tab);
                setError(null);
              }}
              className={`min-h-[38px] rounded-lg text-xs font-bold transition ${
                mode === tab ? 'bg-white text-[#18181B] shadow-2xs' : 'text-[#52525B]'
              }`}
            >
              {tab === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          {mode === 'register' && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-bold text-[#52525B]">
                Nombre completo
              </label>
              <input
                id="auth-name"
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Ej. Ana López"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-zinc-300 px-3 text-sm focus:border-[#E11D48] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-bold text-[#52525B]">
              Correo electrónico
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="correo@ejemplo.com"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-zinc-300 px-3 text-sm focus:border-[#E11D48] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block text-xs font-bold text-[#52525B]"
            >
              Contraseña
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-zinc-300 px-3 text-sm focus:border-[#E11D48] focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="min-h-[46px] w-full rounded-xl bg-[#E11D48] text-sm font-extrabold text-white transition hover:bg-[#BE123C] disabled:opacity-60"
          >
            {isSubmitting
              ? 'Procesando...'
              : mode === 'login'
                ? 'Entrar'
                : 'Registrarme'}
          </button>
        </form>

        <div className="my-4 flex items-center gap-3 text-xs text-zinc-400">
          <div className="h-px flex-1 bg-zinc-200" />
          <span>o</span>
          <div className="h-px flex-1 bg-zinc-200" />
        </div>

        <button
          type="button"
          disabled={isSubmitting}
          onClick={handleGoogle}
          className="min-h-[46px] w-full rounded-xl border border-zinc-300 bg-white text-sm font-bold text-[#18181B] transition hover:bg-zinc-50 disabled:opacity-60"
        >
          Continuar con Google
        </button>
      </div>
    </div>
  );
}
