import { STRINGS, type Locale, type StringKey } from './strings';

let currentLocale: Locale = 'en';

export function setLocale(locale: Locale): void {
  currentLocale = locale;
}

/** Translate a key, interpolating {vars}. Falls back to English, then the raw key. */
export function t(key: StringKey, vars?: Record<string, string | number>): string {
  const table = STRINGS[currentLocale] ?? STRINGS.en;
  let str: string = (table as Record<string, string>)[key] ?? STRINGS.en[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    }
  }
  return str;
}
