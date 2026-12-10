import { useState } from 'react';
import { t } from '@/i18n/index';
import type { Lang } from '@/i18n/config';
import { signOut as doSignOut } from '@/lib/auth';
import { setAuthUser, authStore } from '@/lib/auth-store';
import { localizedPath } from '@/i18n/config';

interface Props {
  lang: Lang;
}

export default function ProfileDropdown({ lang }: Props) {
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await doSignOut();
      setAuthUser(null);
      authStore.set({ user: null, isLoading: false, error: null });
      window.location.href = localizedPath(lang, 'formulas');
    } catch {
      // Erreur silencieuse, l'utilisateur reste connecté
    }
  };

  return (
    <div className='relative inline-block'>
      <button
        onClick={() => setOpen(!open)}
        className='flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-surface-2 focus:outline-none focus:ring-2 focus:ring-focus-ring transition-colors'
        aria-haspopup='menu'
        aria-expanded={open}
      >
        {t(lang, 'auth.signIn')}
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
    </div>
  );
}

