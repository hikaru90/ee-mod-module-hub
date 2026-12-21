/**
 * The kit rules (owner 2026-12-21, docs/design-system.md › The kit — binding): every control, chip, heading,
 * line of text, icon and avatar is a kit (shadcn) component at a kit size; nothing is hand-sized, hand-nudged
 * or centred any way but flexbox. These checks find what breaks that, file by file. They read markup only
 * (they decide nothing about meaning): a tag, its static class list, the rule it breaks and what to use.
 */
export type KitHit = { file: string; line: number; rule: KitRule; message: string; snippet: string }
export type KitRule =
  | 'hand-built-control'
  | 'kit-override'
  | 'raw-heading'
  | 'off-scale-text'
  | 'icon-size'
  | 'legacy-chip'
  | 'not-flex'
  | 'avatar-size'
  | 'hand-built-tabs'

export const KIT_RULES: Record<KitRule, string> = {
  'hand-built-control':
    'a hand-styled <button>/<a>: use Button (an action), Item (a row), Badge (a chip), PillTabs (a switch), DropdownMenu/Command items (a menu entry)',
  'kit-override':
    'a size, padding, height or text class on a kit component: pick its `size`/`variant` (Button default|xs|icon|icon-xs, Avatar sm|default|lg|xl), never a class',
  'raw-heading': 'a raw <h1>–<h6>: use Heading (level 1 page, 2 section, 3 card/panel/dialog) — PageTitle/SectionHeader render 1 and 2',
  'off-scale-text':
    'a text size off the type scale: use Heading/Text (or type-title/section/label/body/small/mono); text-xs/text-sm only inside a kit part',
  'icon-size': 'an icon off the icon scale: inside a kit component no size at all; standalone size-4 (16), size-3 (12) or size-5 (20, marks)',
  'legacy-chip': 'the retired .chip classes: use Badge (variant, dot)',
  'not-flex':
    'centred another way than flexbox (inline-grid / place-items / inline-block / leading-none nudges): use flex items-center (justify-center|start|between)',
  'avatar-size': 'an avatar off the four sizes: UserAvatar/Avatar size sm (24) | default (32) | lg (48) | xl (96)',
  'hand-built-tabs':
    'a hand-built tab bar (role="tablist" on a plain element, or a rounded-full bg-muted p-0.5/p-1 track): use PillTabs (role nav|group|tablist|radiogroup, onselect/href/name) — one tab style',
}

const KIT_TAGS = /^(Button|Badge|PillTabs|UserAvatar|Avatar\.Root|Avatar|Item\.Root|Item)$/
const OVERRIDE = /^(?:[a-z0-9-]+:)*(h-(?!auto\b|full\b|fit\b)\S+|min-h-\S+|size-\S+|p[xytbserl]?-\S+|text-(xs|sm|base|lg|xl|[2-9]xl|\[[^\]]*\])|leading-\S+)$/
const OFF_SCALE = /^(?:[a-z0-9-]+:)*(text-\[(?:\d|\.)[^\]]*\]|text-(base|lg|xl|[2-9]xl))$/
const NOT_FLEX = /^(?:[a-z0-9-]+:)*(inline-grid|place-items-center|place-content-center|inline-block)$/
const ICON_OK = /^(?:[a-z0-9-]+:)*size-(3|4|5|\(--icon(-xs|-lg)?\))$/
const LOOK = /^(?:[a-z0-9-]+:)*(surface-(light|ink|rim)|border(-\S+)?|bg-(primary|secondary|card|background|muted|accent)(\/\d+)?|shadow(-\S+)?)$/
const BOX = /^(?:[a-z0-9-]+:)*(h-\d\S*|size-\d\S*|py-\S+|min-h-\d\S*)$/
const ROUND = /^(?:[a-z0-9-]+:)*rounded(-\S+)?$/
const PILL = /^(?:[a-z0-9-]+:)*rounded-full$/
const MUTED = /^(?:[a-z0-9-]+:)*bg-muted(\/\d+)?$/
const TRACK_PAD = /^(?:[a-z0-9-]+:)*p-(0\.5|1)$/
/**
 * Where tab tracks may be drawn: the kit's own parts (shadcn primitives in lib/components/ui/, which the CLI
 * does not scan either) and PillTabs itself. A strip that is part of an app's canvas rather than a switch
 * between views (a spreadsheet's sheet tabs under the grid) is a kit part too: it lives in the app's
 * lib/components/ui/ — the one exemption every kit rule shares; there is no per-line ignore.
 */
const KIT_PARTS = /(^|\/)lib\/components\/ui\//
const TAB_HOME = /(^|\/)lib\/components\/page\/pill-tabs\.svelte$/

function lineOf(src: string, index: number): number {
  let n = 1
  for (let i = 0; i < index; i++) if (src.charCodeAt(i) === 10) n++
  return n
}

/** The static classes of a tag: `class="…"` plus the string literals inside `class={…}`. */
function classesOf(tag: string): string[] {
  const out: string[] = []
  const stat = /\sclass="([^"]*)"/.exec(tag)
  if (stat) {
    out.push(...stat[1].replace(/\{[^}]*\}/g, ' ').split(/\s+/))
    for (const expr of stat[1].matchAll(/\{([^}]*)\}/g))
      for (const lit of expr[1].matchAll(/'([^']*)'|`([^`]*)`/g)) out.push(...(lit[1] ?? lit[2]).split(/\s+/))
  }
  const dyn = /\sclass=\{([\s\S]*?)\}(?=\s|\/?>)/.exec(tag)
  if (dyn) for (const lit of dyn[1].matchAll(/'([^']*)'|"([^"]*)"|`([^`]*)`/g)) out.push(...(lit[1] ?? lit[2] ?? lit[3]).split(/\s+/))
  return out.filter(Boolean)
}

/** Lucide components imported in this file (`import X from '@lucide/svelte/icons/x'` or `{ X } from '@lucide/svelte'`). */
function lucideNames(src: string): Set<string> {
  const names = new Set<string>()
  for (const m of src.matchAll(/import\s+(\w+)\s+from\s+['"]@lucide\/svelte\/icons\/[^'"]+['"]/g)) names.add(m[1])
  for (const m of src.matchAll(/import\s*\{([^}]*)\}\s*from\s*['"]@lucide\/svelte['"]/g))
    for (const n of m[1].split(',')) names.add(n.trim().split(/\s+as\s+/).pop()!)
  return names
}

/** Every kit-rule hit in one .svelte file's source. */
export function kitHits(file: string, src: string): KitHit[] {
  const hits: KitHit[] = []
  const path = file.replaceAll('\\', '/')
  if (KIT_PARTS.test(path)) return hits
  const tabHome = TAB_HOME.test(path)
  const markup = src.replace(/<script[\s\S]*?<\/script>/g, (s) => s.replace(/[^\n]/g, ' ')).replace(/<style[\s\S]*?<\/style>/g, (s) => s.replace(/[^\n]/g, ' '))
  const icons = lucideNames(src)
  const hit = (index: number, rule: KitRule, tag: string, detail = '') =>
    hits.push({ file, line: lineOf(markup, index), rule, message: KIT_RULES[rule] + (detail ? ` (${detail})` : ''), snippet: tag.replace(/\s+/g, ' ').slice(0, 140) })
  for (const m of markup.matchAll(/<([A-Za-z][\w.]*)\b(?:[^>"'{]|"[^"]*"|'[^']*'|\{(?:[^{}]|\{[^{}]*\})*\})*>/g)) {
    const tag = m[0]
    const name = m[1]
    const cls = classesOf(tag)
    if (/^h[1-6]$/.test(name)) hit(m.index, 'raw-heading', tag)
    if (KIT_TAGS.test(name)) {
      const bad = cls.filter((c) => OVERRIDE.test(c))
      // A link-styled Button (h-auto, no padding) is text, not a control.
      if (bad.length && !(name === 'Button' && cls.includes('h-auto'))) hit(m.index, 'kit-override', tag, bad.join(' '))
      if (name === 'UserAvatar' || name.startsWith('Avatar')) {
        const size = /\ssize=(?:"([^"]*)"|\{([^}]*)\})/.exec(tag)
        if (size && (size[2] !== undefined ? /^\s*\d/.test(size[2]) : !/^(sm|default|lg|xl)$/.test(size[1]))) hit(m.index, 'avatar-size', tag, size[0].trim())
      }
    } else if (icons.has(name)) {
      const bad = cls.filter((c) => /^(?:[a-z0-9-]+:)*(size-|h-|w-)/.test(c) && !ICON_OK.test(c))
      if (bad.length) hit(m.index, 'icon-size', tag, bad.join(' '))
    } else if (name === 'button' || name === 'a') {
      // A canvas item drawn at a computed position (a calendar event block, a marker: `absolute` + an inline
      // position style) is not a control in the flow; the kit has no part for it and needs none.
      const onCanvas = cls.includes('absolute') && /\sstyle=/.test(tag)
      if (!onCanvas && cls.some((c) => BOX.test(c)) && cls.some((c) => ROUND.test(c)) && cls.some((c) => LOOK.test(c) || /hover:bg-/.test(c)))
        hit(m.index, 'hand-built-control', tag)
    }
    // A tab bar drawn by hand: a plain element that says it is a tablist, or the PillTabs track look
    // (rounded-full + bg-muted + p-0.5/p-1 together; an avatar, dot or meter has no track padding).
    // A canvas's own strip of tabs (a spreadsheet's sheet tabs under its grid) says so with `data-canvas-tabs`.
    if (!tabHome && /^[a-z]/.test(name) && !/\sdata-canvas-tabs[\s=>]/.test(tag)) {
      const tablist = /\srole=(?:"tablist"|'tablist')/.test(tag)
      const track = cls.some((c) => PILL.test(c)) && cls.some((c) => MUTED.test(c)) && cls.some((c) => TRACK_PAD.test(c))
      if (tablist || track) hit(m.index, 'hand-built-tabs', tag)
    }
    const off = cls.filter((c) => OFF_SCALE.test(c))
    if (off.length) hit(m.index, 'off-scale-text', tag, off.join(' '))
    if (cls.some((c) => /^(?:[a-z0-9-]+:)*chip(-\w+)?$/.test(c))) hit(m.index, 'legacy-chip', tag)
    const nf = cls.filter((c) => NOT_FLEX.test(c))
    if (nf.length) hit(m.index, 'not-flex', tag, nf.join(' '))
  }
  return hits
}
