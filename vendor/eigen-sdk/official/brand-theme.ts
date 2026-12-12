import { clampChroma, converter, parse } from 'culori'

/**
 * The brand theme format, an SDK pure helper (plan/phase-module-repos.md, group (b); brand on the SDK):
 * font classes and stacks, WCAG contrast and its enforcement, and the CSS a visual set's tokens become.
 * The Brand module writes visual sets with it; the core applies the active set with the very same code
 * (the whole-app re-skin), reading it through src/lib/brand-theme/{fonts,font-stack,contrast,emitter}.ts,
 * which re-export this file — one source, like hostname.ts. Its own entry,
 * `eigen-sdk/official/brand-theme`, because it needs the npm package `culori` (the barrel stays free of it).
 * Moved verbatim from those four core files (2026-12-11); their sections follow in that order.
 */

// ── fonts (was src/lib/brand-theme/fonts.ts) ──────────────────────────────────────────────────
/**
 * Exact-match font classification for the style vector (phase-2d M3, V6).
 *
 * Typography enters the similarity math as a categorical class per font slot
 * (sans | serif | mono | display). Classification is an exact-name lookup over
 * this pinned table — never substring/keyword guessing (AGENTS.md: no string
 * heuristics for meaning). A family missing from the table is a build-time
 * loud error: extend the table with the family's true class, review the
 * corpus diff, commit.
 *
 * Every family listed here is OFL (or substituted to OFL downstream by
 * modules/brand/corpus/mapping.mjs before it can reach a corpus item).
 */

export type FontClass = 'sans' | 'serif' | 'mono' | 'display'

export const FONT_CLASS_TABLE: Record<string, FontClass> = {
  // sans
  Inter: 'sans',
  Geist: 'sans',
  'DM Sans': 'sans',
  'Open Sans': 'sans',
  Montserrat: 'sans',
  Poppins: 'sans',
  Outfit: 'sans',
  'Plus Jakarta Sans': 'sans',
  Quicksand: 'sans',
  Roboto: 'sans',
  'Work Sans': 'sans',
  Manrope: 'sans',
  Archivo: 'sans',
  Sora: 'sans',
  Nunito: 'sans',
  Oxanium: 'sans',
  'Inter Tight': 'sans',
  'Zen Kaku Gothic New': 'sans',
  'Libre Franklin': 'sans',
  Jost: 'sans',
  Karla: 'sans',
  'IBM Plex Sans': 'sans',
  'IBM Plex Sans Condensed': 'sans',
  'Public Sans': 'sans',
  'Nunito Sans': 'sans',
  'Source Sans 3': 'sans',
  Lato: 'sans',
  'Josefin Sans': 'sans',
  Rajdhani: 'sans',
  // serif
  'Source Serif 4': 'serif',
  'Libre Baskerville': 'serif',
  Lora: 'serif',
  Merriweather: 'serif',
  'Playfair Display': 'serif',
  'Cormorant Garamond': 'serif',
  Newsreader: 'serif',
  'EB Garamond': 'serif',
  'Libre Caslon Text': 'serif',
  'Bodoni Moda': 'serif',
  // mono
  'JetBrains Mono': 'mono',
  'Fira Code': 'mono',
  'Geist Mono': 'mono',
  'IBM Plex Mono': 'mono',
  'Roboto Mono': 'mono',
  'Space Mono': 'mono',
  'Ubuntu Mono': 'mono',
  'Source Code Pro': 'mono',
  'Courier Prime': 'mono',
  VT323: 'mono',
  'Share Tech Mono': 'mono',
  // display
  'Space Grotesk': 'display',
  Fraunces: 'display',
  'Instrument Serif': 'display',
  // display — decorative faces, used only in the heading (font-display) slot
  Oswald: 'display',
  Anton: 'display',
  'Baloo 2': 'display',
  'Patrick Hand': 'display',
  'Poiret One': 'display',
  Shrikhand: 'display',
  'Press Start 2P': 'display',
  Syne: 'display',
  Orbitron: 'display',
  Gloock: 'display',
}

/**
 * Classify one font family by exact table lookup. Throws loud on unknown
 * families — extend FONT_CLASS_TABLE instead of guessing.
 */
export function classifyFontFamily(family: string): FontClass {
  const cls = FONT_CLASS_TABLE[family]
  if (!cls) {
    throw new Error(
      `unknown font family "${family}" — add it to FONT_CLASS_TABLE (style-format/fonts.ts) with its true class before it enters the corpus`,
    )
  }
  return cls
}

/**
 * Distance matrix over font classes (symmetric, 0 diagonal). Coarse ordering:
 * mono is furthest from everything (terminal idiom), display sits nearest
 * sans, serif/display share editorial DNA.
 */
export const FONT_CLASS_DISTANCE: Record<FontClass, Record<FontClass, number>> = {
  sans: { sans: 0, serif: 0.5, mono: 0.75, display: 0.25 },
  serif: { sans: 0.5, serif: 0, mono: 0.75, display: 0.5 },
  mono: { sans: 0.75, serif: 0.75, mono: 0, display: 0.75 },
  display: { sans: 0.25, serif: 0.5, mono: 0.75, display: 0 },
}

// ── font stacks (was src/lib/brand-theme/font-stack.ts) ─────────────────────────────────────
/**
 * Font stacks of a brand's token set (phase brand-picker, B4 §3.4): the font roles, their generic
 * fallbacks and the brand families the box self-hosts. Core-owned: the root layout applies the active visual set
 * to the whole app with them, and the brand module's design-system view and materials use the same.
 */

export const FONT_ROLES = ['--font-display', '--font-sans', '--font-mono'] as const
type FontRole = (typeof FONT_ROLES)[number]

/** CSS generic family keywords (exact list) — never fetched as web fonts. */
const GENERIC_FAMILIES = new Set([
  'serif',
  'sans-serif',
  'monospace',
  'cursive',
  'fantasy',
  'system-ui',
  'ui-serif',
  'ui-sans-serif',
  'ui-monospace',
  'ui-rounded',
  'math',
  'emoji',
  'fangsong',
])

const FALLBACK_BY_CLASS: Record<FontClass, string> = {
  sans: 'ui-sans-serif, system-ui, sans-serif',
  serif: 'ui-serif, Georgia, serif',
  display: 'ui-serif, Georgia, serif',
  mono: 'ui-monospace, SFMono-Regular, Menlo, monospace',
}

const FALLBACK_BY_ROLE: Record<FontRole, FontClass> = {
  '--font-display': 'serif',
  '--font-sans': 'sans',
  '--font-mono': 'mono',
}

/** Split a font-family value into its families (quotes stripped). */
export function fontFamilies(value: string): string[] {
  return value
    .split(',')
    .map((part) =>
      part
        .trim()
        .replace(/^["']|["']$/g, '')
        .trim(),
    )
    .filter((part) => part.length > 0)
}

/** The leading (brand) family of a font-family value, or null when it is only generics. */
export function primaryFamily(value: string): string | null {
  const [first] = fontFamilies(value)
  return first && !GENERIC_FAMILIES.has(first) ? first : null
}

/**
 * A font stack that always ends in generic fallbacks: the brand family first,
 * then the fallback for its class (exact FONT_CLASS_TABLE lookup; an unknown
 * family takes its role's class). Values that already end in a generic stay.
 */
export function withFontFallback(role: FontRole, value: string): string {
  const families = fontFamilies(value)
  if (families.length > 0 && GENERIC_FAMILIES.has(families[families.length - 1])) return value
  const lead = primaryFamily(value)
  const cls = (lead ? FONT_CLASS_TABLE[lead] : undefined) ?? FALLBACK_BY_ROLE[role]
  return `${value.trim()}, ${FALLBACK_BY_CLASS[cls]}`
}

/**
 * The distinct brand families of a token record's font roles (display, sans,
 * mono), in role order. Their files are self-hosted by the box (font-face.ts);
 * generic keywords are never fetched.
 */
export function brandFontFamilies(...records: (Record<string, string> | null | undefined)[]): string[] {
  const seen = new Set<string>()
  for (const cssVars of records) {
    if (!cssVars) continue
    for (const role of FONT_ROLES) {
      const value = cssVars[role]
      const family = value ? primaryFamily(value) : null
      if (family) seen.add(family)
    }
  }
  return [...seen]
}

/** Every font role of a token record with its generic fallback stack appended. */
export function withFontFallbacks(vars: Record<string, string>): Record<string, string> {
  const out = { ...vars }
  for (const role of FONT_ROLES) {
    if (out[role]) out[role] = withFontFallback(role, out[role])
  }
  return out
}

// ── contrast (was src/lib/brand-theme/contrast.ts) ──────────────────────────────────────────

/**
 * WCAG 2.1 contrast for the theme tokens (Contribute b73604ff, round 3 W6):
 * the ONE list of token pairs the UI paints together, the ratio math (with
 * alpha compositing, the way the browser paints `text-x/60` or `bg-x/10`),
 * and the deterministic correction an active brand set goes through before
 * it themes the app.
 *
 * Used by the app's own token spec (src/routes/layout.contrast.spec.ts) and by
 * the brand emitter (emitter.ts / component-set.ts), so the app's tokens and a
 * company's brand tokens are held to the same minimums.
 */

/** SC 1.4.3: body text. */
export const AA_TEXT = 4.5
/** SC 1.4.11: UI component boundaries and focus indicators (and SC 1.4.3 large text). */
export const AA_UI = 3

/** Opaque-or-not sRGB, channels 0..1. */
export type Rgba = { r: number; g: number; b: number; alpha: number }

/** One painted layer: a token, optionally with a Tailwind opacity modifier (`bg-muted/50` → 0.5). */
export type ThemeLayer = { token: `--${string}`; alpha?: number }

export type ContrastPair = {
  id: string
  /** The text / indicator painted on top. This is the token a correction moves. */
  fg: ThemeLayer
  /** The surface under it, bottom layer first; the bottom layer must be opaque. */
  on: readonly ThemeLayer[]
  min: number
  /** Where the UI paints this pair (keeps the list honest). */
  use: string
}

const toRgb = converter('rgb')
const toOklch = converter('oklch')

function clip(n: number): number {
  return Math.min(1, Math.max(0, n))
}

/** Parse a CSS color token value; unparseable values fail loud (no guessing). */
export function parseColor(value: string, what: string): Rgba {
  const parsed = parse(value.trim())
  const rgb = parsed ? toRgb(parsed) : undefined
  if (!rgb || rgb.r === undefined || rgb.g === undefined || rgb.b === undefined) {
    throw new Error(`contrast: unparseable color for ${what}: "${value}"`)
  }
  return { r: clip(rgb.r), g: clip(rgb.g), b: clip(rgb.b), alpha: clip(rgb.alpha ?? 1) }
}

/** Source-over compositing of `top` onto an opaque `bottom` (gamma-encoded sRGB, as browsers paint). */
export function composite(top: Rgba, bottom: Rgba): Rgba {
  if (bottom.alpha < 1) throw new Error('contrast: composite needs an opaque bottom layer')
  const a = top.alpha
  return {
    r: top.r * a + bottom.r * (1 - a),
    g: top.g * a + bottom.g * (1 - a),
    b: top.b * a + bottom.b * (1 - a),
    alpha: 1,
  }
}

function linear(c: number): number {
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

/** WCAG 2.1 relative luminance of an opaque color. */
export function relativeLuminance(color: Rgba): number {
  if (color.alpha < 1) throw new Error('contrast: luminance needs an opaque color')
  return 0.2126 * linear(color.r) + 0.7152 * linear(color.g) + 0.0722 * linear(color.b)
}

/** WCAG 2.1 contrast ratio of two opaque colors (1..21). */
export function contrastRatio(a: Rgba, b: Rgba): number {
  const la = relativeLuminance(a)
  const lb = relativeLuminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

function layerColor(tokens: Record<string, string>, layer: ThemeLayer): Rgba {
  const value = tokens[layer.token]
  if (value === undefined) throw new Error(`contrast: token ${layer.token} is not declared`)
  const color = parseColor(value, layer.token)
  return { ...color, alpha: color.alpha * (layer.alpha ?? 1) }
}

/** The opaque surface a pair's foreground lands on. */
export function resolveSurface(
  tokens: Record<string, string>,
  layers: readonly ThemeLayer[],
): Rgba {
  const [bottom, ...rest] = layers
  if (!bottom) throw new Error('contrast: a surface needs at least one layer')
  const base = layerColor(tokens, bottom)
  if (base.alpha < 1) {
    throw new Error(`contrast: bottom layer ${bottom.token} must be opaque (alpha ${base.alpha})`)
  }
  return rest.reduce((under, layer) => composite(layerColor(tokens, layer), under), base)
}

/** The painted contrast of one pair under a token record. */
export function pairContrast(tokens: Record<string, string>, pair: ContrastPair): number {
  const surface = resolveSurface(tokens, pair.on)
  return contrastRatio(composite(layerColor(tokens, pair.fg), surface), surface)
}

function pairTokens(pair: ContrastPair): string[] {
  return [pair.fg.token, ...pair.on.map((layer) => layer.token)]
}

const fg = (token: `--${string}`, alpha?: number): ThemeLayer =>
  alpha === undefined ? { token } : { token, alpha }

function pairsOn(
  fgLayer: ThemeLayer,
  surfaces: readonly (readonly ThemeLayer[])[],
  min: number,
  use: string,
): ContrastPair[] {
  return surfaces.map((on) => ({
    id: `${fgLayer.token.slice(2)}${fgLayer.alpha === undefined ? '' : `/${fgLayer.alpha * 100}`} on ${on
      .map((l) => `${l.token.slice(2)}${l.alpha === undefined ? '' : `/${l.alpha * 100}`}`)
      .join(' + ')}`,
    fg: fgLayer,
    on,
    min,
    use,
  }))
}

const BG: ThemeLayer[] = [{ token: '--background' }]
const CARD: ThemeLayer[] = [{ token: '--card' }]
const POPOVER: ThemeLayer[] = [{ token: '--popover' }]
const MUTED: ThemeLayer[] = [{ token: '--muted' }]
const PLAIN_SURFACES = [BG, CARD, POPOVER, MUTED]

/**
 * Every token pair the shared UI paints together (src/lib/components/ui/** and
 * the shells). Text pairs at 4.5:1 — all of them carry body-size text, so the
 * large-text 3:1 never applies to a token pair. UI pairs at 3:1: the input
 * boundary (text fields, select, checkbox, radio, switch track) and the focus
 * ring. `--border` is not here on purpose: it draws decorative separators
 * (cards, dividers, table rules), which SC 1.4.11 exempts; every control whose
 * boundary identifies it uses `--input`.
 */
export const THEME_CONTRAST_PAIRS: readonly ContrastPair[] = [
  ...pairsOn(fg('--foreground'), PLAIN_SURFACES, AA_TEXT, 'body text on every surface'),
  ...pairsOn(fg('--card-foreground'), [CARD], AA_TEXT, 'card text'),
  ...pairsOn(fg('--popover-foreground'), [POPOVER], AA_TEXT, 'popover / select / dialog text'),
  ...pairsOn(
    fg('--primary-foreground'),
    [[{ token: '--primary' }]],
    AA_TEXT,
    'default button, badge',
  ),
  ...pairsOn(
    fg('--secondary-foreground'),
    [[{ token: '--secondary' }]],
    AA_TEXT,
    'secondary button, badge',
  ),
  ...pairsOn(
    fg('--accent-foreground'),
    [[{ token: '--accent' }]],
    AA_TEXT,
    'highlighted menu / select item',
  ),
  ...pairsOn(
    fg('--muted-foreground'),
    PLAIN_SURFACES,
    AA_TEXT,
    'secondary text: descriptions, captions, placeholders, inactive tabs',
  ),
  ...pairsOn(
    fg('--destructive'),
    [
      ...PLAIN_SURFACES,
      [{ token: '--background' }, { token: '--destructive', alpha: 0.1 }],
      [{ token: '--card' }, { token: '--destructive', alpha: 0.1 }],
      [{ token: '--background' }, { token: '--destructive', alpha: 0.2 }],
      [{ token: '--card' }, { token: '--destructive', alpha: 0.2 }],
    ],
    AA_TEXT,
    'error text; destructive button / badge (tinted fill)',
  ),
  ...pairsOn(fg('--input'), [BG, CARD, POPOVER], AA_UI, 'form control boundary, switch track'),
  ...pairsOn(fg('--ring'), PLAIN_SURFACES, AA_UI, 'focus ring'),
]

export type ContrastResult = { pair: ContrastPair; ratio: number; pass: boolean }

/** Measure every pair; a pair whose token is missing from `tokens` fails loud. */
export function auditContrast(
  tokens: Record<string, string>,
  pairs: readonly ContrastPair[] = THEME_CONTRAST_PAIRS,
): ContrastResult[] {
  return pairs.map((pair) => {
    const ratio = pairContrast(tokens, pair)
    return { pair, ratio, pass: ratio >= pair.min }
  })
}

// ---------------------------------------------------------------------------
// Correction (brand sets)
// ---------------------------------------------------------------------------

type Oklcha = { l: number; c: number; h: number; alpha: number }

function round(n: number, digits: number): number {
  const f = 10 ** digits
  return Math.round(n * f) / f
}

function toOklcha(value: string, what: string): Oklcha {
  const parsed = parse(value.trim())
  const o = parsed ? toOklch(parsed) : undefined
  if (!o || o.l === undefined)
    throw new Error(`contrast: unparseable color for ${what}: "${value}"`)
  return { l: o.l, c: o.c ?? 0, h: o.h ?? 0, alpha: o.alpha ?? 1 }
}

/** In-gamut (sRGB) oklch() text: chroma is reduced, never lightness, so the measured ratio is what paints. */
function formatOklcha(color: Oklcha): string {
  const fitted = clampChroma({ mode: 'oklch', l: color.l, c: color.c, h: color.h }, 'oklch')
  const l = round(fitted.l ?? color.l, 4)
  const c = round(fitted.c ?? 0, 4)
  const h = round(fitted.h ?? color.h, 2)
  const alpha = round(color.alpha, 3)
  return alpha < 1 ? `oklch(${l} ${c} ${h} / ${alpha})` : `oklch(${l} ${c} ${h})`
}

const L_STEP = 0.005
const ALPHA_STEP = 0.01
const MAX_STEPS = 400

/**
 * One deterministic step away from the surface: a translucent token on the
 * right side of the surface gains opacity first (keeps its hue and look),
 * otherwise OKLCH lightness moves. Null when nothing is left to move.
 */
function step(color: Oklcha, darken: boolean, surfaceLuminance: number): Oklcha | null {
  if (color.alpha < 1) {
    const opaque = parseColor(formatOklcha({ ...color, alpha: 1 }), 'step')
    const rightSide = darken
      ? relativeLuminance(opaque) < surfaceLuminance
      : relativeLuminance(opaque) > surfaceLuminance
    if (rightSide) return { ...color, alpha: Math.min(1, round(color.alpha + ALPHA_STEP, 3)) }
  }
  const l = darken
    ? Math.max(0, round(color.l - L_STEP, 4))
    : Math.min(1, round(color.l + L_STEP, 4))
  if (l === color.l) {
    return color.alpha < 1
      ? { ...color, alpha: Math.min(1, round(color.alpha + ALPHA_STEP, 3)) }
      : null
  }
  return { ...color, l }
}

/** Toward whichever end (black or white) has more contrast headroom on a surface. */
function darkenOn(surfaceLuminance: number): boolean {
  return (surfaceLuminance + 0.05) / 0.05 >= 1.05 / (surfaceLuminance + 0.05)
}

/** Step `token` in one direction until every pair passes; fails loud when it runs out of room. */
function moveUntilPass(
  out: Record<string, string>,
  token: string,
  pairs: readonly ContrastPair[],
  darken: boolean | null,
): void {
  const failing = () => pairs.find((pair) => pairContrast(out, pair) < pair.min)
  let first = failing()
  if (!first) return
  const surfaceLuminance = relativeLuminance(resolveSurface(out, first.on))
  const down = darken ?? darkenOn(surfaceLuminance)
  let color = toOklcha(out[token], token)
  for (let i = 0; i < MAX_STEPS && first; i++) {
    const next = step(color, down, surfaceLuminance)
    if (!next) break
    color = next
    out[token] = formatOklcha(color)
    first = failing()
  }
  if (first) {
    throw new Error(
      `contrast: ${first.id} cannot reach ${first.min}:1 (best ${pairContrast(out, first).toFixed(2)}:1) — the theme leaves no room for ${token}`,
    )
  }
}

const BACKGROUND = '--background'
/** Surfaces that carry the theme's own text colours next to the background. */
const TEXT_SURFACES = ['--card', '--popover', '--muted'] as const
const TEXT_TOKENS = ['--foreground', '--muted-foreground'] as const

/**
 * The tokens corrected so every pair meets its minimum, staying as close to
 * the theme as the minimums allow; a token that already passes is returned
 * byte-identical. Three deterministic passes:
 *  1. each foreground / indicator is anchored on `--background` (moved in
 *     OKLCH lightness, or opacity for a translucent token);
 *  2. a card / popover / muted surface that sits on the wrong side of the
 *     theme's text colours (a dark `--muted` in a light theme — common in
 *     daisyUI mappings) or so close to them that no text colour can reach AA
 *     on it moves toward the background until the theme's own text passes on
 *     it — otherwise surfaces never move: they are the brand;
 *  3. every foreground / indicator moves until all its pairs pass.
 * Pairs the record does not fully declare are not this record's to correct
 * (the app's own tokens cover the rest; every brand creation path emits the
 * full role set). An unreachable minimum fails loud.
 */
export function enforceContrast(
  tokens: Record<string, string>,
  pairs: readonly ContrastPair[] = THEME_CONTRAST_PAIRS,
): Record<string, string> {
  const out = { ...tokens }
  const declared = pairs.filter((pair) => pairTokens(pair).every((token) => token in out))
  const movable = [...new Set(declared.map((pair) => pair.fg.token))]
  const own = (token: string) => declared.filter((pair) => pair.fg.token === token)

  // 1. Anchor on the background.
  for (const token of movable) {
    const anchor = own(token).filter(
      (pair) =>
        pair.on.length === 1 && pair.on[0].token === BACKGROUND && pair.on[0].alpha === undefined,
    )
    moveUntilPass(out, token, anchor, null)
  }

  // 2. Bring incoherent text surfaces to the background's side.
  if (BACKGROUND in out) {
    const bg = parseColor(out[BACKGROUND], BACKGROUND)
    const bgLum = relativeLuminance(bg)
    for (const surface of TEXT_SURFACES) {
      if (!(surface in out)) continue
      const refs = TEXT_TOKENS.filter((token) => token in out)
      const checks: ContrastPair[] = refs.map((token) => ({
        id: `${token.slice(2)} on ${surface.slice(2)}`,
        fg: { token },
        on: [{ token: surface }],
        min: AA_TEXT,
        use: 'surface coherence',
      }))
      const sLum = relativeLuminance(resolveSurface(out, [{ token: surface }]))
      const incoherent = refs.find((token) => {
        const refLum = relativeLuminance(composite(parseColor(out[token], token), bg))
        const darkText = bgLum > refLum
        const wrongSide = darkText ? sLum <= refLum : sLum >= refLum
        const best = darkText ? (sLum + 0.05) / 0.05 : 1.05 / (sLum + 0.05)
        return wrongSide || best < AA_TEXT
      })
      if (incoherent === undefined) continue
      const refLum = relativeLuminance(composite(parseColor(out[incoherent], incoherent), bg))
      moveUntilPass(out, surface, checks, bgLum < refLum)
    }
  }

  // 3. Every pair.
  for (const token of movable) moveUntilPass(out, token, own(token), null)
  return out
}

// ── CSS of a visual set (was src/lib/brand-theme/emitter.ts) ────────────────────────────────

/**
 * Deterministic CSS emitter: custom-property records -> a css text block.
 * Keys are sorted so identical token sets always render byte-identical text.
 */
export function toCssText(cssVars: Record<string, string>, selector: string): string {
  const lines = Object.keys(cssVars)
    .sort()
    .map((key) => `  ${key}: ${cssVars[key]};`)
  return [`${selector} {`, ...lines, '}', ''].join('\n')
}

/**
 * A set's light and dark tokens held to WCAG 2.1 AA (contrast.ts,
 * enforceContrast): light = the set's tokens; dark = the dark tokens over the
 * (corrected) light ones, exactly as the cascade composes them in dark mode.
 * The dark record carries the set's own dark tokens plus every role the
 * correction had to change for dark (a light-only `--input` on a dark
 * background, say). Null dark = the light tokens apply in both modes.
 */
export function accessibleTokens(
  cssVars: Record<string, string>,
  darkCssVars: Record<string, string> | null,
): { light: Record<string, string>; dark: Record<string, string> | null } {
  const light = enforceContrast(cssVars)
  if (!darkCssVars || Object.keys(darkCssVars).length === 0) return { light, dark: null }
  const composed = { ...light, ...darkCssVars }
  const corrected = enforceContrast(composed)
  const dark = { ...darkCssVars }
  for (const [key, value] of Object.entries(corrected)) {
    if (value !== composed[key]) dark[key] = value
  }
  return { light, dark }
}

/**
 * The global token override for an ACTIVE visual set (phase-2d M5/V9): a
 * `:root` block, plus a `.dark` block when the set carries dark tokens.
 * Emitted as one unlayered stylesheet so it wins the cascade against the
 * app's layered `@layer base` :root declarations at equal specificity, and —
 * for the app's unlayered `.dark` block — lands after the bundled CSS in
 * document order (SvelteKit renders manifest stylesheets before the root
 * layout's head content). The tokens pass through accessibleTokens first, so
 * a brand themes the app at AA contrast. Deterministic: identical tokens,
 * identical text.
 */
export function activeVisualSetCss(
  cssVars: Record<string, string>,
  darkCssVars: Record<string, string> | null,
): string {
  const { light, dark } = accessibleTokens(cssVars, darkCssVars)
  // Wish 95027aca: specificity, not document order, decides the cascade —
  // `html:root` (0,1,1) beats the app's `:root`/`.dark` (0,1,0) and
  // `html:root.dark` (0,2,1) beats both, whichever stylesheet lands last (route
  // CSS can follow the head tag after client navigation). A set without dark
  // tokens applies in light mode only, so dark mode keeps the app's dark theme
  // instead of the set's light colours.
  if (!dark) return toCssText(light, 'html:root:not(.dark)')
  return toCssText(light, 'html:root') + toCssText(dark, 'html:root.dark')
}

/**
 * The override wrapped in exactly one <style> element for injection from the
 * root layout's <svelte:head> (via {@html} — the content is emitter output
 * over owner-approved tokens, never user input).
 */
export function activeVisualSetStyleTag(
  cssVars: Record<string, string>,
  darkCssVars: Record<string, string> | null,
): string {
  return `<style>\n${activeVisualSetCss(cssVars, darkCssVars)}</style>`
}

/**
 * Shell aliases for an active set (C3, brand-wide): the visual sets carry the
 * semantic shadcn roles, never the app-only ones, so without these the
 * sidebar, headings, overlays and shadows kept the app's own neutrals while
 * the set was active. Every alias is derived from the set's own roles and is
 * emitted only when the set does not declare that key itself:
 *  - `--sidebar*`  → the set's background/foreground/primary/accent/border/ring
 *    (the sidebar is tinted 6% toward primary so the chosen colour reads in the
 *    chrome); declared as var() references in :root so a `.dark` block that
 *    redefines the roles re-derives them,
 *  - `--font-heading` → the set's display font (headings use it),
 *  - `--overlay` → a dark tint of the primary (dialog/drawer scrims),
 *  - `--theme-color` → the set's background (status bar of the browser / installed app),
 *  - `--shadow-1..3: none` when the set has no elevation tokens (flat).
 * Font fallback stacks come from the component set (withFontFallbacks).
 * Default app (no active set): none of this is emitted — the app keeps its own tokens.
 */
export function brandShellVars(cssVars: Record<string, string>): Record<string, string> {
  const aliases: Record<string, string> = {
    '--sidebar': 'color-mix(in oklab, var(--primary) 6%, var(--background))',
    '--sidebar-foreground': 'var(--foreground)',
    '--sidebar-primary': 'var(--primary)',
    '--sidebar-primary-foreground': 'var(--primary-foreground)',
    '--sidebar-accent': 'color-mix(in oklab, var(--primary) 14%, var(--background))',
    '--sidebar-accent-foreground': 'var(--foreground)',
    '--sidebar-border': 'var(--border)',
    '--sidebar-ring': 'var(--ring)',
    '--font-heading': 'var(--font-display)',
    '--overlay': 'color-mix(in oklab, var(--primary) 20%, black)',
    // The root layout copies it into <meta name="theme-color"> (browser and installed-app status bar).
    '--theme-color': 'var(--background)',
  }
  if (!('--shadow-1' in cssVars)) {
    aliases['--shadow-1'] = 'none'
    aliases['--shadow-2'] = 'none'
    aliases['--shadow-3'] = 'none'
  }
  return { ...aliases, ...cssVars }
}

// ── the box's brand font files, as a service (brand on the SDK) ────────────────────────────────
// An import in the appended part; ES imports are hoisted.
import type { OfficialModuleContext } from './module'

/**
 * The fonts a style names, from the box's own font copies (never Google): the core's font cache
 * (src/lib/server/brand-theme/font-cache.ts), which the core's pages serve from too. Brand's material
 * export inlines them into the page it prints. Injected as `ctx.brandFonts`.
 */
export type ModuleBrandFonts = {
  /** The @font-face rules for these families with their files inlined as data URLs ('' for none). */
  inlineFontFaceCss(families: string[]): Promise<string>
}

export type WithBrandFonts = { brandFonts: ModuleBrandFonts }

/** The brand-fonts service of this module's context; throws when the host injected none. */
export function brandFontsOf(ctx: OfficialModuleContext): ModuleBrandFonts {
  const fonts = (ctx as OfficialModuleContext & Partial<WithBrandFonts>).brandFonts
  if (!fonts) throw new Error(`module ${ctx.moduleId}: its context has no brand fonts service (the core's module host injects ctx.brandFonts)`)
  return fonts
}
