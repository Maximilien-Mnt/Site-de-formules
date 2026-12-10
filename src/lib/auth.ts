// Supabase client et helpers d'authentification.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.SUPABASE_URL ?? '';
const supabaseAnonKey = import.meta.env.SUPABASE_ANON_KEY ?? '';

let supabase: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (typeof window === 'undefined') return null;
  if (!supabase && supabaseUrl && supabaseAnonKey) {
    supabase = createClient(supabaseUrl, supabaseAnonKey);
  }
  return supabase;
}

export function isAuthConfigured(): boolean {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

// Interfaces et types utilisateur.
export interface AuthUser {
  id: string;
  email: string | null;
  name: string | null;
  avatarUrl: string | null;
  createdAt: string | null;
}

export interface AuthState {
  user: AuthUser | null;
  session: { accessToken: string; refreshToken: string; expiresAt: number } | null;
  isLoading: boolean;
  error: string | null;
}

export function mapUser(u: any): AuthUser | null {
  if (!u) return null;
  return {
    id: u.id,
    email: u.email ?? null,
    name: u.user_metadata?.full_name ?? u.user_metadata?.name ?? null,
    avatarUrl: u.user_metadata?.avatar_url ?? null,
    createdAt: u.created_at ?? null,
  };
}

// Auth : email / mot de passe.
export async function signIn(email: string, password: string): Promise<{ user: AuthUser | null; error: string | null }> {
  const sb = getSupabase();
  if (!sb) return { user: null, error: 'auth.error.network' };
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) return { user: null, error: error.message };
  return { user: mapUser(data.user), error: null };
}

export async function signUp(email: string, password: string): Promise<{ user: AuthUser | null; error: string | null }> {
  const sb = getSupabase();
  if (!sb) return { user: null, error: 'auth.error.network' };
  const { data, error } = await sb.auth.signUp({ email, password });
  if (error) return { user: null, error: error.message };
  return { user: mapUser(data.user), error: null };
}

export async function signOut(): Promise<{ error: string | null }> {
  const sb = getSupabase();
  if (!sb) return { error: 'auth.error.network' };
  const { error } = await sb.auth.signOut();
  if (error) return { error: error.message };
  return { error: null };
}

export async function resetPassword(email: string): Promise<{ error: string | null }> {
  const sb = getSupabase();
  if (!sb) return { error: 'auth.error.network' };
  const { error } = await sb.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.origin + '/fr/auth/callback',
  });
  if (error) return { error: error.message };
  return { error: null };
}

export async function getSession(): Promise<{ user: AuthUser | null; session: any }> {
  const sb = getSupabase();
  if (!sb) return { user: null, session: null };
  const { data } = await sb.auth.getSession();
  return { user: mapUser(data.session?.user ?? null), session: data.session };
}

export async function getUser(): Promise<AuthUser | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data } = await sb.auth.getUser();
  return mapUser(data.user);
}

export function onAuthStateChange(callback: (user: AuthUser | null) => void) {
  const sb = getSupabase();
  if (!sb) return () => {};
  const { data } = sb.auth.onAuthStateChange((_event, session) => {
    callback(mapUser(session?.user ?? null));
  });
  return data.subscription;
}

