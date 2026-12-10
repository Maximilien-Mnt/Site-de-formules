import { useState } from 'react';
import { t } from '@/i18n/index';
import type { Lang } from '@/i18n/config';
import { signUp as doSignUp } from '@/lib/auth';
import { setAuthUser, setAuthLoading, setAuthError, authStore } from '@/lib/auth-store';

interface Props {
  lang: Lang;
  onSuccess?: () => void;
}

export default function SignUpForm({ lang, onSuccess }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [terms, setTerms] = useState(false);
  const [age, setAge] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== confirmPassword) {
      setError('Les deux mots de passe sont identiques.');
      return;
    }
    if (!terms || !age) {
      setError('Veuillez accepter les conditions et confirmer votre age.');
      return;
    }
    setLoading(true);
    try {
      const { user, error: err } = await doSignUp(email, password);
      if (err || !user) {
        setError(err ?? 'auth.error.emailExists');
        setAuthError(err ?? 'auth.error.emailExists');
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
          minLength={8}
          className='w-full px-3 py-2 border border-border rounded bg-surface text-text focus:outline-none focus:ring-2 focus:ring-focus-ring'
        />
      </div>
      <div>
        <label className='block text-sm font-medium text-text mb-1'>{t(lang, 'auth.confirmPassword')}</label>
        <input
          type='password'
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          className='w-full px-3 py-2 border border-border rounded bg-surface text-text focus:outline-none focus:ring-2 focus:ring-focus-ring'
        />
      </div>
      <div className='flex items-start gap-2'>
        <input
          type='checkbox'
          checked={terms}
          onChange={(e) => setTerms(e.target.checked)}
          className='mt-1 text-primary focus:ring-focus-ring'
        />
        <label className='text-sm text-text leading-none'>
          {t(lang, 'auth.terms')}
        </label>
      </div>
      <div className='flex items-start gap-2'>
        <input
          type='checkbox'
          checked={age}
          onChange={(e) => setAge(e.target.checked)}
          className='mt-1 text-primary focus:ring-focus-ring'
        />
        <label className='text-sm text-text leading-none'>{t(lang, 'auth.ageNotice')}</label>
      </div>
      {error && (
        <div className='text-sm text-error' role='alert'>{t(lang, error as any)}</div>
      )}
      <button
        type='submit'
        disabled={loading}
        className='w-full px-4 py-2 bg-primary text-surface rounded font-medium hover:bg-primary/90 disabled:bg-surface-2 disabled:text-muted transition-colors'
      >
        {loading ? t(lang, 'common.loading') : t(lang, 'auth.signUp')}
      </button>
      <p className='text-sm text-muted text-center'>
        {t(lang, 'auth.haveAccount')} <a href='/fr/login' className='text-primary hover:underline'>{t(lang, 'auth.signIn')}</a>
      </p>
    </form>
  );
}

