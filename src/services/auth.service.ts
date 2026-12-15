import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../config/firebase';
import { isFirebaseConfigured } from '../config/env';
import type { UserProfile } from '../types/domain';
import {
  DEMO_KEYS,
  getDemoSessionUid,
  getDemoUsers,
  saveDemoUsers,
  setDemoSessionUid,
  subscribeDemoKey,
} from './localDemoStore';

async function ensureFirebaseProfile(params: {
  uid: string;
  email: string;
  displayName: string;
}): Promise<UserProfile> {
  if (!db) {
    throw new Error('Firestore no está inicializado.');
  }
  const ref = doc(db, 'users', params.uid);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    const data = snap.data();
    return {
      uid: params.uid,
      email: String(data.email ?? params.email),
      displayName: String(data.displayName ?? params.displayName),
      phone: data.phone ? String(data.phone) : undefined,
      defaultAddress: data.defaultAddress ? String(data.defaultAddress) : undefined,
      role: data.role === 'admin' ? 'admin' : 'customer',
      createdAt: String(data.createdAt ?? new Date().toISOString()),
    };
  }

  const nowIso = new Date().toISOString();
  const profile: UserProfile = {
    uid: params.uid,
    email: params.email,
    displayName: params.displayName || params.email.split('@')[0],
    role: 'customer',
    createdAt: nowIso,
  };
  await setDoc(ref, {
    ...profile,
    createdAt: serverTimestamp(),
  });
  return profile;
}

export function subscribeAuthState(
  callback: (user: UserProfile | null) => void,
): () => void {
  if (!isFirebaseConfigured || !auth) {
    const emit = () => {
      const uid = getDemoSessionUid();
      const found = uid ? getDemoUsers().find((u) => u.uid === uid) ?? null : null;
      callback(found);
    };
    emit();
    const unsubSession = subscribeDemoKey(DEMO_KEYS.sessionUid, emit);
    const unsubUsers = subscribeDemoKey(DEMO_KEYS.users, emit);
    return () => {
      unsubSession();
      unsubUsers();
    };
  }

  return onAuthStateChanged(auth, async (fbUser) => {
    if (!fbUser) {
      callback(null);
      return;
    }
    const profile = await ensureFirebaseProfile({
      uid: fbUser.uid,
      email: fbUser.email ?? '',
      displayName: fbUser.displayName ?? fbUser.email?.split('@')[0] ?? 'Cliente',
    });
    callback(profile);
  });
}

export async function registerWithEmail(params: {
  email: string;
  password: string;
  displayName: string;
}): Promise<UserProfile> {
  if (!isFirebaseConfigured || !auth) {
    const users = getDemoUsers();
    const normalizedEmail = params.email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw new Error('Ya existe una cuenta registrada con ese correo.');
    }
    const newUser: UserProfile = {
      uid: `demo-${Date.now()}`,
      email: normalizedEmail,
      displayName: params.displayName.trim(),
      role: users.length === 0 ? 'admin' : 'customer',
      createdAt: new Date().toISOString(),
    };
    saveDemoUsers([...users, newUser]);
    setDemoSessionUid(newUser.uid);
    return newUser;
  }

  const cred = await createUserWithEmailAndPassword(auth, params.email, params.password);
  await updateProfile(cred.user, { displayName: params.displayName.trim() });
  return ensureFirebaseProfile({
    uid: cred.user.uid,
    email: cred.user.email ?? params.email,
    displayName: params.displayName.trim(),
  });
}

export async function loginWithEmail(email: string, password: string): Promise<UserProfile> {
  if (!isFirebaseConfigured || !auth) {
    const users = getDemoUsers();
    const normalizedEmail = email.trim().toLowerCase();
    const existing = users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!existing) {
      throw new Error('Usuario no encontrado en modo local. Crea una cuenta primero.');
    }
    setDemoSessionUid(existing.uid);
    return existing;
  }

  const cred = await signInWithEmailAndPassword(auth, email, password);
  return ensureFirebaseProfile({
    uid: cred.user.uid,
    email: cred.user.email ?? email,
    displayName: cred.user.displayName ?? email.split('@')[0],
  });
}

export async function loginWithGoogle(): Promise<UserProfile> {
  if (!isFirebaseConfigured || !auth || !googleProvider) {
    const users = getDemoUsers();
    const demoGoogleEmail = 'cliente.google@danfast.local';
    let user = users.find((u) => u.email === demoGoogleEmail);
    if (!user) {
      user = {
        uid: 'demo-google-user',
        email: demoGoogleEmail,
        displayName: 'Cliente Danfast',
        role: 'customer',
        createdAt: new Date().toISOString(),
      };
      saveDemoUsers([...users, user]);
    }
    setDemoSessionUid(user.uid);
    return user;
  }

  const cred = await signInWithPopup(auth, googleProvider);
  return ensureFirebaseProfile({
    uid: cred.user.uid,
    email: cred.user.email ?? '',
    displayName: cred.user.displayName ?? 'Cliente Danfast',
  });
}

export async function updateUserProfileData(
  uid: string,
  updates: { displayName: string; phone?: string; defaultAddress?: string },
): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    const users = getDemoUsers().map((u) =>
      u.uid === uid
        ? {
            ...u,
            displayName: updates.displayName.trim(),
            phone: updates.phone?.trim() || undefined,
            defaultAddress: updates.defaultAddress?.trim() || undefined,
          }
        : u,
    );
    saveDemoUsers(users);
    return;
  }

  await updateDoc(doc(db, 'users', uid), {
    displayName: updates.displayName.trim(),
    phone: updates.phone?.trim() ?? '',
    defaultAddress: updates.defaultAddress?.trim() ?? '',
  });
}

export async function logoutUser(): Promise<void> {
  if (!isFirebaseConfigured || !auth) {
    setDemoSessionUid(null);
    return;
  }
  await signOut(auth);
}
