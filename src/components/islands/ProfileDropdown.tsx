import { useState } from 'react';
import { t } from '@/i18n/index';
import type { Lang } from '@/i18n/config';
import { localizedPath } from '@/i18n/config';
import { signOut } from '@/lib/auth';
import { authStore } from '@/lib/auth-store';
import type { AuthUser } from '@/lib/auth';

interface Props {
  lang: Lang;
}

export default function ProfileDropdown({ lang }: Props) {
  const [open, setOpen] = useState(false);
  const state = authStore.get();
  const user: AuthUser | null = state.user;

  const handleLogout = async () => {
    try {
      await signOut();
      authStore.set({ user: null, isLoading: false, error: null });
      window.location.href = localizedPath(lang, 'formulas');
    } catch {
      // silencieux
    }
  };

  const handleLoginClick = () => {
    window.location.href = localizedPath(lang, 'login');
  };

  return (
    <div className='relative inline-block'>
      {user ? (
        <>
          <button
            onClick={() => setOpen(!open)}
            className='flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-surface-2 focus:outline-none focus:ring-2 focus:ring-focus-ring transition-colors'
            aria-haspopup='menu'
            aria-expanded={open}
          >
            <span className='hidden sm:inline text-sm font-medium text-text'>{user.name || user.email}</span>
            <svg className='w-4 h-4 text-muted' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
              <path strokeLinecap='round' strokeLinejoin='round' strokeWidth='2' d='M19 9l-7 7-7-7' />
            </svg>
          </button>
          {open && (
            <div className='absolute right-0 mt-2 w-48 rounded-lg border border-border bg-surface shadow-lg py-2 z-50'>
              <a
                href={localizedPath(lang, 'account')}
                className='block px-4 py-2 text-sm text-text hover:bg-surface-2'
              >
                {t(lang, 'auth.account')}
              </a>
              <a
                href='#'
                onClick={(e) => { e.preventDefault(); handleLogout(); }}
                className='block px-4 py-2 text-sm text-error hover:bg-surface-2'
              >
                {t(lang, 'auth.logout')}
              </a>
            </div>
          )}
        </>
      ) : (
        <button
          onClick={handleLoginClick}
          className='flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-surface-2 focus:outline-none focus:ring-2 focus:ring-focus-ring transition-colors'
          aria-label={t(lang, 'auth.signIn')}
        >
          {t(lang, 'auth.signIn')}
        </button>
      )}
    </div>
  );
}