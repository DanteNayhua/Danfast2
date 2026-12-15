import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  loginWithEmail,
  loginWithGoogle,
  logoutUser,
  registerWithEmail,
  subscribeAuthState,
  updateUserProfileData,
} from '../services/auth.service';
import type { UserProfile } from '../types/domain';

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<UserProfile>;
  register: (params: {
    email: string;
    password: string;
    displayName: string;
  }) => Promise<UserProfile>;
  loginGoogle: () => Promise<UserProfile>;
  updateProfile: (updates: {
    displayName: string;
    phone?: string;
    defaultAddress?: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeAuthState((profile) => {
      setUser(profile);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const updateProfile = async (updates: {
    displayName: string;
    phone?: string;
    defaultAddress?: string;
  }) => {
    if (!user) return;
    await updateUserProfileData(user.uid, updates);
    setUser((prev) =>
      prev
        ? {
            ...prev,
            displayName: updates.displayName.trim(),
            phone: updates.phone?.trim() || undefined,
            defaultAddress: updates.defaultAddress?.trim() || undefined,
          }
        : prev,
    );
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login: loginWithEmail,
        register: registerWithEmail,
        loginGoogle: loginWithGoogle,
        updateProfile,
        logout: logoutUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe usarse dentro de AuthProvider.');
  }
  return ctx;
}
