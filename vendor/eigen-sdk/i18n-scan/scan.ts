import { readFileSync } from 'node:fs'
import path from 'node:path'
import { findHardcodedText } from './hardcoded-text.ts'
import { findHardcodedScriptText } from './hardcoded-ts-text.ts'
import type { I18nScope } from './scope.ts'

/**
 * The i18n guard's hits (the core's `npm run lint:i18n`, a module repo's `npm run check:i18n`):
 * hard-coded person-visible text in Svelte and UI TypeScript. The gate is zero hits.
 */
export type I18nHit = {
  file: string
  line: number
  /** text | attribute | prop | expression | property | de-missing | de-params */
  kind: string
  /** The attribute/prop/property name, or the message key. */
  name?: string
  text: string
}

export function formatHit(h: I18nHit): string {
  const what = h.name ? `${h.name}="${h.text}"` : h.text
  return `${h.file}:${h.line} [${h.kind}] ${what}`
}

export function svelteHits(root: string, file: string, untranslatable: ReadonlySet<string>): I18nHit[] {
  return findHardcodedText(readFileSync(path.join(root, file), 'utf8'), untranslatable).map((h) => ({
    file,
    line: h.line,
    kind: h.kind,
    name: h.attribute,
    text: h.text,
  }))
}

export function tsHits(root: string, file: string, untranslatable: ReadonlySet<string>): I18nHit[] {
  return findHardcodedScriptText(readFileSync(path.join(root, file), 'utf8'), untranslatable, file).map((h) => ({
    file,
    line: h.line,
    kind: h.kind,
    name: h.attribute,
    text: h.text,
  }))
}

/** Every hard-coded text hit of a scope. */
export function scopeHits(root: string, scope: I18nScope, untranslatable: ReadonlySet<string>): I18nHit[] {
  return [
    ...scope.translatedFiles().flatMap((f) => svelteHits(root, f, untranslatable)),
    ...scope.uiTsFiles().flatMap((f) => tsHits(root, f, untranslatable)),
  ]
}

/** Prints the hits and a count per kind; returns the exit code (0 = none). */
export function reportHits(hits: I18nHit[], name: string, clean: string): number {
  for (const hit of hits) console.log(formatHit(hit))
  if (hits.length === 0) {
    console.log(`${name}: ${clean}`)
    return 0
  }
  const byKind = new Map<string, number>()
  for (const h of hits) byKind.set(h.kind, (byKind.get(h.kind) ?? 0) + 1)
  console.error(
    `\n${name}: ${hits.length} hits (${[...byKind].map(([k, n]) => `${k} ${n}`).join(', ')}) in ${new Set(hits.map((h) => h.file)).size} files`,
  )
  return 1
}
