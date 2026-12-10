// Store d'etat auth — nanostore persistant (fallback localStorage si Supabase indisponible).
import { atom } from 'nanostores';
import { persistentAtom } from '@nanostores/persistent';
import type { WritableAtom } from 'nanostores';
import type { AuthUser } from './auth';

export interface AuthStoreState {
  user: AuthUser | null;
  isLoading: boolean;
  error: string | null;
}

export const initialAuthState: AuthStoreState = {
  user: null,
  isLoading: false,
  error: null,
};

function decodeAuth(raw: string | null): AuthStoreState {
  if (!raw) return initialAuthState;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && 'user' in parsed) {
      return { ...initialAuthState, ...parsed } as AuthStoreState;
    }
    return initialAuthState;
  } catch {
    return initialAuthState;
  }
}

export const authStore: WritableAtom<AuthStoreState> = persistentAtom<AuthStoreState>(
  'formulo:auth:v1',
  initialAuthState,
  {
    encode: (value) => JSON.stringify(value),
    decode: decodeAuth,
  }
);

/** Met a jour l'erreur du store. */
export function setAuthError(error: string | null): void {
  const s = authStore.get();
  authStore.set({ ...s, error });
}

/** Met a jour l'etat de chargement. */
export function setAuthLoading(loading: boolean): void {
  const s = authStore.get();
  authStore.set({ ...s, isLoading: loading });
}

/** Enregistre l'utilisateur connecte. */
export function setAuthUser(user: AuthUser | null): void {
  const s = authStore.get();
  authStore.set({ ...s, user, error: null });
}

