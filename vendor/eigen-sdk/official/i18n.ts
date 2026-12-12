/**
 * A module's own strings (plan/phase-module-repos.md, "i18n"): every module ships its catalog in its
 * own code, one entry per language the app speaks; the core's catalog (messages/*.json) holds only
 * the core's. `defineMessages` checks the catalog when the module loads: every language present,
 * every language with the same keys — a missing string is a load failure, never an English stand-in.
 */

/** The languages of the app (project.inlang/settings.json); the host proves they match. */
export const LOCALES = ['en', 'de'] as const
export type Locale = (typeof LOCALES)[number]
export const BASE_LOCALE: Locale = 'en'

/** One string per key; `{name}` placeholders are filled from params. */
export type Catalog<K extends string> = Record<Locale, Record<K, string>>

export type Messages<K extends string> = {
  t(key: K, locale: Locale, params?: Record<string, string | number>): string
  keys: readonly K[]
}

export function defineMessages<K extends string>(moduleId: string, catalog: Catalog<K>): Messages<K> {
  const base = Object.keys(catalog[BASE_LOCALE] ?? {}).sort() as K[]
  if (base.length === 0) throw new Error(`module ${moduleId}: its message catalog has no ${BASE_LOCALE} strings`)
  for (const locale of LOCALES) {
    const strings = catalog[locale] as Record<string, unknown> | undefined
    if (!strings) throw new Error(`module ${moduleId}: its message catalog has no ${locale} strings`)
    const keys = Object.keys(strings).sort()
    const missing = base.filter((k) => !keys.includes(k))
    const extra = keys.filter((k) => !(base as string[]).includes(k))
    if (missing.length > 0 || extra.length > 0)
      throw new Error(
        `module ${moduleId}: its ${locale} strings differ from ${BASE_LOCALE}${missing.length ? ` (missing ${missing.join(', ')})` : ''}${extra.length ? ` (extra ${extra.join(', ')})` : ''}`,
      )
    for (const k of keys)
      if (typeof strings[k] !== 'string' || (strings[k] as string).trim() === '')
        throw new Error(`module ${moduleId}: its ${locale} string ${k} is empty`)
  }
  return {
    keys: base,
    t(key, locale, params) {
      const strings = catalog[locale] as Record<string, string> | undefined
      if (!strings) throw new Error(`module ${moduleId}: no strings in ${String(locale)}`)
      const text = strings[key]
      if (text === undefined) throw new Error(`module ${moduleId}: no string ${key} in ${locale}`)
      return text.replace(/\{(\w+)\}/g, (whole, name: string) => {
        const value = params?.[name]
        if (value === undefined) throw new Error(`module ${moduleId}: string ${key} needs the parameter ${name}`)
        return String(value)
      })
    },
  }
}

/**
 * Appended (wave 3b): a module's catalog with the core's `m.key(params)` call shape, for pages:
 * `const m = messageFns(myMessages, uiLocale)` (uiLocale from the UI kit). The locale is read at
 * every call, as the core's own messages read it, so a language switch shows at the next render.
 */
export type MessageFns<K extends string> = { readonly [P in K]: (params?: Record<string, string | number>) => string }

export function messageFns<K extends string>(messages: Messages<K>, locale: () => Locale): MessageFns<K> {
  const fns = {} as Record<K, (params?: Record<string, string | number>) => string>
  for (const key of messages.keys) fns[key] = (params) => messages.t(key, locale(), params)
  return fns
}
