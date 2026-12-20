#!/usr/bin/env node
/**
 * A module repo's i18n gate (coreApi 1.12.0): the core's zero-tolerance `lint:i18n` rules on the
 * module's own files. In the module's package.json:
 *   "check:i18n": "node vendor/eigen-sdk/i18n-scan/cli.ts"      (Node ≥ 22.18 runs .ts as is)
 * and in its gate. Scans every `.svelte` file and every UI `.ts` file of the checkout (cwd, or the
 * directory given) except vendor/, dist/, specs, fixtures and harnesses; a module's own strings live
 * in its catalog (`defineMessages`, which checks every language at load). Text that reads the same in
 * every language beyond the core's list goes in `i18n-untranslatable.json` at the module root:
 * `[{ "text": "…", "reason": "…" }]` (every entry says why). Exit 0 = no hits, 1 = hits or an error.
 */
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { reportHits, scopeHits } from './scan.ts'
import { i18nScope, type ExcludedPath } from './scope.ts'
import { UNTRANSLATABLE } from './untranslatable.ts'

export const MODULE_EXCLUDED: readonly ExcludedPath[] = [
  { path: '*/fixtures/', reason: 'test fixtures' },
  { path: '*-harness.svelte', reason: 'component-test harnesses, mounted only by specs' },
  { path: '*-fixtures.ts', reason: 'spec fixtures' },
  { path: '*.spec.svelte', reason: 'test-only component' },
  { path: '*.test.svelte', reason: 'test-only component' },
]

/** The module's own exceptions (i18n-untranslatable.json), each with its reason; none when the file is absent. */
export function moduleUntranslatable(root: string): string[] {
  const file = path.join(root, 'i18n-untranslatable.json')
  if (!existsSync(file)) return []
  const entries = JSON.parse(readFileSync(file, 'utf8')) as unknown
  if (!Array.isArray(entries)) throw new Error('i18n-untranslatable.json: expected an array of { text, reason }')
  return entries.map((e, i) => {
    const { text, reason } = (e ?? {}) as { text?: unknown; reason?: unknown }
    if (typeof text !== 'string' || text === '' || typeof reason !== 'string' || reason.trim() === '')
      throw new Error(`i18n-untranslatable.json[${i}]: every entry needs a text and the reason it reads the same in every language`)
    return text
  })
}

export function scanModule(root: string) {
  if (!existsSync(path.join(root, 'release.json')) && !existsSync(path.join(root, 'module.yaml')))
    throw new Error(`${root} is not a module (no release.json or module.yaml)`)
  const scope = i18nScope(root, {
    roots: ['.'],
    skipDirs: ['vendor', 'dist'],
    excluded: MODULE_EXCLUDED,
    serverOnly: (f) => f.split('/').includes('server'),
  })
  const untranslatable = new Set([...UNTRANSLATABLE.map((e) => e.text), ...moduleUntranslatable(root)])
  return scopeHits(root, scope, untranslatable)
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const root = path.resolve(process.argv[2] ?? process.cwd())
  try {
    process.exitCode = reportHits(scanModule(root), 'check:i18n', 'no hard-coded person-visible text')
  } catch (err) {
    console.error(`check:i18n: ${err instanceof Error ? err.message : String(err)}`)
    process.exitCode = 1
  }
}
