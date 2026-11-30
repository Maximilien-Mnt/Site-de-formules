import { t } from '@/i18n/index';
import type { Lang } from '@/i18n/config';

interface Props {
  lang?: Lang;
  /** Libellé affiché (par défaut : common.loading). */
  label?: string;
}

export default function LoadingScreen({ lang = 'fr', label }: Props) {
  const loadingLabel = label ?? t(lang, 'common.loading');

  return (
    <div
      className="flex flex-col items-center justify-center min-h-[50vh] text-center"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary-soft mb-4">
        <svg
          className="w-5 h-5 text-primary animate-spin"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
          />
        </svg>
      </div>
      <p className="font-sans text-sm text-muted">{loadingLabel}</p>
    </div>
  );
}
