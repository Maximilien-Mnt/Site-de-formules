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
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [terms, setTerms] = useState(false);
  const [age, setAge] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const passwordRules = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    digit: /\d/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };
  const allRulesValid = Object.values(passwordRules).every(Boolean);
  const passwordsMatch = password === confirmPassword && password.length > 0;
  const formValid = allRulesValid && passwordsMatch && terms && age;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!terms || !age) {
      setError('Veuillez accepter les conditions et confirmer votre âge.');
      return;
    }
    if (!allRulesValid) {
      setError('Le mot de passe ne respecte pas toutes les règles de sécurité.');
      return;
    }
    if (!passwordsMatch) {
      setError('Les deux mots de passe sont identiques.');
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

  const ruleLabel = (key: string): string => {
    const labels: Record<string, string> = {
      length: t(lang, 'auth.passwordRule.length'),
      uppercase: t(lang, 'auth.passwordRule.uppercase'),
      lowercase: t(lang, 'auth.passwordRule.lowercase'),
      digit: t(lang, 'auth.passwordRule.digit'),
      special: t(lang, 'auth.passwordRule.special'),
    };
    return labels[key] ?? key;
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
          autoComplete='new-password'
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={8}
          className='w-full px-3 py-2 border border-border rounded bg-surface text-text focus:outline-none focus:ring-2 focus:ring-focus-ring pr-10'
        />
        <button
          type='button'
          onClick={() => setShowPassword(!showPassword)}
          className='absolute right-3 top-1/2 -mt-2 text-muted hover:text-text transition-colors'
          aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
        >
          {showPassword ? 'Masquer' : 'Voir'}
        </button>
      </div>
      <div className='relative'>
        <label className='block text-sm font-medium text-text mb-1'>{t(lang, 'auth.confirmPassword')}</label>
        <input
          type={showConfirmPassword ? 'text' : 'password'}
          autoComplete='new-password'
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          className='w-full px-3 py-2 border border-border rounded bg-surface text-text focus:outline-none focus:ring-2 focus:ring-focus-ring pr-10'
        />
        <button
          type='button'
          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
          className='absolute right-3 top-1/2 -mt-2 text-muted hover:text-text transition-colors'
          aria-label={showConfirmPassword ? 'Masquer la confirmation' : 'Afficher la confirmation'}
        >
          {showConfirmPassword ? 'Masquer' : 'Voir'}
        </button>
      </div>
      <div className='bg-surface-2 rounded-lg p-4 border border-border'>
        <p className='text-sm font-medium text-text mb-3'>{t(lang, 'auth.passwordRules')}</p>
        <ul className='space-y-2 text-sm'>
          {Object.entries(passwordRules).map(([key, valid]) => (
            <li key={key} className='flex items-center gap-2'>
              <span className={
                'w-4 h-4 rounded border flex items-center justify-center font-bold text-xs ' +
                (valid ? 'bg-primary text-primary border-primary' : 'text-muted border-muted')
              }>
                {valid ? '✓' : ''}
              </span>
              <span className={valid ? 'text-text' : 'text-muted'}>{ruleLabel(key)}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className='flex items-start gap-2'>
        <input
          type='checkbox'
          checked={terms}
          onChange={(e) => setTerms(e.target.checked)}
          className='mt-1 text-primary focus:ring-focus-ring'
          autoComplete='off'
        />
        <label className='text-sm text-text leading-none'>{t(lang, 'auth.terms')}</label>
      </div>
      <div className='flex items-start gap-2'>
        <input
          type='checkbox'
          checked={age}
          onChange={(e) => setAge(e.target.checked)}
          className='mt-1 text-primary focus:ring-focus-ring'
          autoComplete='off'
        />
        <label className='text-sm text-text leading-none'>{t(lang, 'auth.ageNotice')}</label>
      </div>
      {error && (
        <div className='text-sm text-error' role='alert'>{t(lang, error as any)}</div>
      )}
      <button
        type='submit'
        disabled={loading || !formValid}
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