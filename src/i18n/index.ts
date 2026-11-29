import { DEFAULT_LANG, SUPPORTED_LANGS, localizedPath, getLangFromUrl, type Lang } from './config';
import frMessages from './ui/fr.json';

// Toutes les clés feuilles de fr.json (ex. 'nav.formulas', 'common.results.one', 'common.results.other').
type LeafPaths<T, Prefix extends string = ''> = {
  [K in keyof T & string]: T[K] extends Record<string, unknown>
    ? LeafPaths<T[K], `${Prefix}${K}.`>
    : `${Prefix}${K}`;
}[keyof T & string];

export type TranslationKey = LeafPaths<typeof frMessages>;

interface Messages {
  [lang: string]: Record<string, unknown>;
}

const messages: Messages = { fr: frMessages as Record<string, unknown> };

/**
 * Traduction typée avec interpolation {var}, pluriels (.one/.other via Intl.PluralRules)
 * et repli sur fr si la clé est absente dans la langue demandée.
 *
 * Les clés de base porteuses de pluriel (ex. 'common.results') sont acceptées à l'exécution
 * : t() sélectionne .one ou .other via Intl.PluralRules d'après vars.count.
 */
export function t(
  lang: Lang,
  key: TranslationKey,
  vars: Record<string, string | number> = {},
): string {
  const resolvedLang = messages[lang] ? lang : DEFAULT_LANG;
  const msg = messages[resolvedLang] as Record<string, unknown>;

  // Parcours d'un clé dot-path dans un objet, avec un fallback « clé plate au niveau courant »
  // quand un segment intermédiaire n'existe pas. Ceci gère le mélange de conventions de fr.json :
  // « error-report.title » -> m['error-report']['title'] (imbriqué),
  // « error-report.message.success-detail » -> m['error-report']['message.success-detail']
  // (clé plate contenant des points, valeur { one, other }).
  const resolveNested = (k: string, obj: Record<string, unknown>): unknown => {
    const parts = k.split('.');
    let cur: unknown = obj;
    let i = 0;
    while (i < parts.length) {
      if (!cur || typeof cur !== 'object' || Array.isArray(cur)) return undefined;
      const o = cur as Record<string, unknown>;
      const part = parts[i];
      if (part in o) {
        cur = o[part];
        i += 1;
      } else {
        const remainder = parts.slice(i).join('.');
        if (remainder in o) {
          cur = o[remainder];
          i = parts.length;
        } else {
          return undefined;
        }
      }
    }
    return cur;
  };

  const selectPlural = (obj: Record<string, unknown>): string | undefined => {
    const oneVal = obj['one'];
    const otherVal = obj['other'];
    if (typeof oneVal === 'string' && typeof otherVal === 'string') {
      const count = vars.count !== undefined ? Number(vars.count) : 0;
      const rule = new Intl.PluralRules(resolvedLang).select(count);
      return obj[rule] as string;
    }
    return undefined;
  };

  const resolveTemplate = (k: string, m: Record<string, unknown>): string | undefined => {
    // 1. Pluriels en clés plates à la racine : « common.results.one » / « common.results.other »
    const rootOne = m[`${k}.one`];
    const rootOther = m[`${k}.other`];
    if (typeof rootOne === 'string' && typeof rootOther === 'string') {
      const count = vars.count !== undefined ? Number(vars.count) : 0;
      const rule = new Intl.PluralRules(resolvedLang).select(count);
      return m[`${k}.${rule}`] as string;
    }

    // 2. Clé plate directe à la racine : « site.name »
    const flat = m[k];
    if (typeof flat === 'string') return flat;

    // 3. Parcours imbriqué (ou clé plate à un niveau intermédiaire) :
    //    « error-report.title », « math.error », « catalog.empty.title ».
    const cur = resolveNested(k, m);
    if (typeof cur === 'string') return cur;
    if (cur && typeof cur === 'object' && !Array.isArray(cur)) {
      return selectPlural(cur as Record<string, unknown>);
    }
    return undefined;
  };

  let template = resolveTemplate(key, msg);

  // Repli sur fr si la clé est absente dans la langue demandée
  if (!template && resolvedLang !== DEFAULT_LANG) {
    template = resolveTemplate(key, messages[DEFAULT_LANG]);
  }

  if (!template) return String(key);

  // Interpolation {var} ; placeholder laissé intact si variable absente
  return String(template).replace(/\{([^}]+)\}/g, (_match, name) => {
    if (name in vars) return String(vars[name]);
    return `{${name}}`;
  });
}

export { DEFAULT_LANG, SUPPORTED_LANGS, localizedPath, getLangFromUrl };
export type { Lang };