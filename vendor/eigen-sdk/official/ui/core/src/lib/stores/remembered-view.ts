/**
 * Remembered view settings (owner 2026-12-21): a board's view (board · list · timeline), its
 * filters and sort survive leaving the page and coming back. Per browser, in localStorage — a
 * convenience, never data: blocked storage (private window) just means the defaults.
 *
 * Two shapes:
 * - `rememberedValue` for settings held in component state (a tab, a filter pill, a sort).
 * - `rememberedParams` for settings that are URL state (`?view=`, `?who=`): a visit without any of
 *   them gets the remembered ones back; a link that names one of them wins and is not overwritten.
 */

const PREFIX = 'ee:view:'

function read(key: string): string | null {
  try {
    return localStorage.getItem(PREFIX + key)
  } catch {
    return null
  }
}

function write(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(PREFIX + key)
    else localStorage.setItem(PREFIX + key, value)
  } catch {
    // Storage blocked: the choice lasts for this page only.
  }
}

/** A setting in component state: `load()` in onMount, `save()` where the user changes it. */
export function rememberedValue<T>(key: string, parse: (raw: unknown) => T | undefined) {
  return {
    /** The remembered value, or undefined (nothing remembered, unreadable, or no longer valid). */
    load(): T | undefined {
      const raw = read(key)
      if (raw === null) return undefined
      try {
        return parse(JSON.parse(raw))
      } catch {
        return undefined
      }
    },
    save(value: T): void {
      write(key, JSON.stringify(value))
    },
  }
}

/** Parser for a value from a closed set of strings. */
export function oneOf<T extends string>(allowed: readonly T[]): (raw: unknown) => T | undefined {
  return (raw) => (typeof raw === 'string' && (allowed as readonly string[]).includes(raw) ? (raw as T) : undefined)
}

/** Parser for a table's SortState over known column keys (null = original order). */
export function sortStateOf<K extends string>(
  keys: readonly K[],
): (raw: unknown) => { key: K; dir: 'asc' | 'desc' } | null | undefined {
  return (raw) => {
    if (raw === null) return null
    if (typeof raw !== 'object') return undefined
    const { key, dir } = raw as { key?: unknown; dir?: unknown }
    if (typeof key !== 'string' || !(keys as readonly string[]).includes(key)) return undefined
    if (dir !== 'asc' && dir !== 'desc') return undefined
    return { key: key as K, dir }
  }
}

/**
 * URL-state settings of one page. `save(params)` after the user changes one (the page's own
 * navigation); `restore(url)` on every arrival returns the search to replace the URL with, or null.
 */
export function rememberedParams(key: string, names: readonly string[]) {
  return {
    save(params: URLSearchParams): void {
      const kept: Record<string, string> = {}
      for (const name of names) {
        const value = params.get(name)
        if (value !== null) kept[name] = value
      }
      write(key, Object.keys(kept).length > 0 ? JSON.stringify(kept) : null)
    },
    restore(url: URL): string | null {
      return restoredSearch(url.searchParams, names, read(key))
    },
  }
}

/** Pure core of `restore`: the new search string (with `?`), or null when nothing is to change. */
export function restoredSearch(
  current: URLSearchParams,
  names: readonly string[],
  stored: string | null,
): string | null {
  if (stored === null) return null
  if (names.some((name) => current.has(name))) return null
  let kept: unknown
  try {
    kept = JSON.parse(stored)
  } catch {
    return null
  }
  if (!kept || typeof kept !== 'object') return null
  const next = new URLSearchParams(current)
  let changed = false
  for (const name of names) {
    const value = (kept as Record<string, unknown>)[name]
    if (typeof value === 'string' && value !== '') {
      next.set(name, value)
      changed = true
    }
  }
  return changed ? `?${next.toString()}` : null
}
