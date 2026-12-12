/**
 * `$app/paths` inside a module island: the core serves at the root (paths.relative false, no base).
 * Supported: base, assets, resolve.
 */
export const base = ''
export const assets = ''

/**
 * SvelteKit's `resolve(routeId, params)` with no base: `[name]` / `[...name]` / `[[name]]` segments
 * take their params (a missing required one throws, like SvelteKit), and `(group)` segments are
 * dropped (they are not part of the URL: fa5b939b, a profile link from Messages 404ed); a plain path
 * comes back as is.
 */
export function resolve(id: string, params: Record<string, string | undefined> = {}): string {
  const segments = id.split('/').filter((seg) => !/^\([^)]+\)$/.test(seg)).map((seg) => {
    const m = /^\[(\[)?(\.\.\.)?([^\]]+)\]\]?$/.exec(seg)
    if (!m) return seg
    const value = params[m[3]]
    if (value === undefined) {
      if (m[1] || m[2]) return ''
      throw new Error(`module island: resolve(${id}) is missing the param "${m[3]}"`)
    }
    return m[2] ? value : encodeURIComponent(value)
  })
  return segments.join('/').replace(/\/{2,}/g, '/') || '/'
}
