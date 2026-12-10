import { useState } from 'react';
import { t } from '@/i18n/index';
import type { Lang } from '@/i18n/config';
import { setAuthUser, setAuthLoading, setAuthError, authStore } from '@/lib/auth-store';
import { signIn as doSignIn } from '@/lib/auth';

interface Props {
  lang: Lang;
  onSuccess?: () => void;
}

export default function LoginForm({ lang, onSuccess }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { user, error: err } = await doSignIn(email, password);
      if (err || !user) {
        setError(err ?? 'auth.error.invalidCredentials');
        setAuthError(err ?? 'auth.error.invalidCredentials');
      } else {
        setAuthUser(user);
        authStore.set({ user, isLoading: false, error: null });
        onSuccess?.();
      }
    } catch {
      setError('auth.error.network');
      setAuthError('auth.error.network');
    } finally {
      setLoading(false);
      setAuthLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className='space-y-4'>
      <div>
        <label className='block text-sm font-medium text-text mb-1'>{t(lang, 'auth.email')}</label>
        <input
          type='email'
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className='w-full px-3 py-2 border border-border rounded bg-surface text-text focus:outline-none focus:ring-2 focus:ring-focus-ring'
          placeholder='prenom.nom@example.com'
        />
      </div>
      <div>
        <label className='block text-sm font-medium text-text mb-1'>{t(lang, 'auth.password')}</label>
        <input
          type='password'
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className='w-full px-3 py-2 border border-border rounded bg-surface text-text focus:outline-none focus:ring-2 focus:ring-focus-ring'
        />
      </div>
      {error && (
        <div className='text-sm text-error' role='alert'>{t(lang, error as any)}</div>
      )}
      <button
        type='submit'
        disabled={loading}
        className='w-full px-4 py-2 bg-primary text-surface rounded font-medium hover:bg-primary/90 disabled:bg-surface-2 disabled:text-muted transition-colors'
      >
        {loading ? t(lang, 'common.loading') : t(lang, 'auth.signIn')}
      </button>
      <p className='text-sm text-muted text-center'>
        {t(lang, 'auth.noAccount')} <a href='/fr/signup' className='text-primary hover:underline'>{t(lang, 'auth.signUp')}</a>
      </p>
    </form>
  );
}

