// Tests des helpers d'authentification (logique pure, sans dependance Supabase).
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

// Mock de window (requis par getSupabase qui verifie typeof window)
Object.defineProperty(globalThis, 'window', {
  value: {},
  writable: true,
})

// Mock de localStorage (non disponible dans l environnement de test node)
const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: vi.fn((key: string): string | null => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => { store[key] = value }),
    removeItem: vi.fn((key: string) => { delete store[key] }),
    clear: vi.fn(() => { store = {} }),
  }
})()

Object.defineProperty(globalThis, 'localStorage', {
  value: localStorageMock,
  writable: true,
})

import { mapUser } from './auth'
import { authStore, initialAuthState, setAuthError, setAuthLoading, setAuthUser } from './auth-store'

const sampleUser = {
  id: 'user-123',
  email: 'test@example.com',
  user_metadata: { full_name: 'Test User', avatar_url: null },
  created_at: '2026-01-01T00:00:00Z',
}

beforeEach(() => {
  vi.clearAllMocks()
  authStore.set({ ...initialAuthState })
  localStorageMock.getItem.mockReset()
  localStorageMock.setItem.mockReset()
  localStorageMock.removeItem.mockReset()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('mapUser', () => {
  it('retourne null pour un utilisateur null', () => {
    expect(mapUser(null)).toBeNull()
    expect(mapUser(undefined)).toBeNull()
  })

  it('mappe correctement un utilisateur Supabase', () => {
    const u = mapUser(sampleUser)
    expect(u).toEqual({
      id: 'user-123',
      email: 'test@example.com',
      name: 'Test User',
      avatarUrl: null,
      createdAt: '2026-01-01T00:00:00Z',
    })
  })

  it('utilise le champ name comme fallback pour full_name', () => {
    const u = mapUser({
      ...sampleUser,
      user_metadata: { name: 'Fallback Name' },
    })
    expect(u?.name).toBe('Fallback Name')
  })
})

describe('authStore', () => {
  it('a un etat initial correct', () => {
    expect(authStore.get()).toEqual(initialAuthState)
  })

  it('setAuthUser met a jour l utilisateur et reinitialise l erreur', () => {
    setAuthUser({ id: 'u1', email: 'a@b.com', name: 'A', avatarUrl: null, createdAt: null })
    const s = authStore.get()
    expect(s.user).toEqual({ id: 'u1', email: 'a@b.com', name: 'A', avatarUrl: null, createdAt: null })
    expect(s.error).toBeNull()
  })

  it('setAuthError met a jour l erreur', () => {
    setAuthError('quelque chose ne va pas')
    expect(authStore.get().error).toBe('quelque chose ne va pas')
  })

  it('setAuthLoading met a jour le chargement', () => {
    setAuthLoading(true)
    expect(authStore.get().isLoading).toBe(true)
    setAuthLoading(false)
    expect(authStore.get().isLoading).toBe(false)
  })

  it('persiste dans localStorage', () => {
    authStore.set({
      user: { id: 'persisted', email: 'p@b.com', name: 'Persisted', avatarUrl: null, createdAt: null },
      isLoading: false,
      error: null,
    })
    expect(localStorageMock.setItem).toHaveBeenCalledWith('formulo:auth:v1', expect.any(String))
  })
})