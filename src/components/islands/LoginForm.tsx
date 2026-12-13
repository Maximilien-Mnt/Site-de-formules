import { useState } from 'react';
import { t } from '@/i18n/index';
import type { Lang } from '@/i18n/config';
import { signIn as doSignIn } from '@/lib/auth';
import { setAuthUser, setAuthLoading, setAuthError, authStore } from '@/lib/auth-store';

interface Props {
  lang: Lang;
  onSuccess?: () => void;
}

export default function LoginForm({ lang, onSuccess }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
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
          autoComplete='email'
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className='w-full px-3 py-2 border border-border rounded bg-surface text-text focus:outline-none focus:ring-2 focus:ring-focus-ring'
          placeholder='prenom.nom@example.com'
        />
      </div>
      <div className='relative'>
        <label className='block text-sm font-medium text-text mb-1'>{t(lang, 'auth.password')}</label>
        <input
          type={showPassword ? 'text' : 'password'}
          autoComplete='current-password'
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className='w-full px-3 py-2 border border-border rounded bg-surface text-text focus:outline-none focus:ring-2 focus:ring-focus-ring pr-10'
        />
        <button
          type='button'
          onClick={() => setShowPassword(!showPassword)}
          className='absolute right-3 top-1/2 -mt-2 text-muted hover:text-text transition-colors'
          aria-label={showPassword ? t(lang, 'auth.password') + ' masquer' : t(lang, 'auth.password') + ' afficher'}
        >
          {showPassword ? '🙈' : '👁'}
        </button>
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