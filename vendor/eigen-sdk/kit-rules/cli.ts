#!/usr/bin/env node
/**
 * The kit gate (owner 2026-12-21, docs/design-system.md › The kit): every .svelte file under the given roots
 * (default: the cwd) against the kit rules (rules.ts). The kit's own parts (src/lib/components/ui/) are where
 * sizes live, so they are not scanned; nor are vendor/, node_modules/, dist/ or build output.
 *   node vendor/eigen-sdk/kit-rules/cli.ts            a module repo ("check:kit" in its gate)
 *   node contracts/sdk/kit-rules/cli.ts src           the core
 *   … --summary                                       counts per rule and per folder instead of every hit
 * Exit 0 = no hits, 1 = hits.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'
import { kitHits, type KitHit } from './rules.ts'

const SKIP = new Set(['node_modules', 'vendor', 'dist', 'build', '.svelte-kit', '.git', 'published', 'modules-dist'])
function* walk(dir: string): Generator<string> {
  if (!statSync(dir).isDirectory()) {
    if (dir.endsWith('.svelte')) yield dir
    return
  }
  for (const f of readdirSync(dir)) {
    if (SKIP.has(f)) continue
    const p = path.join(dir, f)
    if (statSync(p).isDirectory()) {
      if (p.split(path.sep).join('/').endsWith('lib/components/ui')) continue
      yield* walk(p)
    } else if (f.endsWith('.svelte') && !/\.(spec|test)\.svelte$|-harness\.svelte$/.test(f)) yield p
  }
}

export function scanKit(roots: string[]): KitHit[] {
  const hits: KitHit[] = []
  for (const root of roots) for (const file of walk(root)) hits.push(...kitHits(file, readFileSync(file, 'utf8')))
  return hits
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2)
  const summary = args.includes('--summary')
  const roots = args.filter((a) => !a.startsWith('--'))
  const hits = scanKit(roots.length ? roots : ['.'])
  if (summary) {
    const by = (key: (h: KitHit) => string) => {
      const m = new Map<string, number>()
      for (const h of hits) m.set(key(h), (m.get(key(h)) ?? 0) + 1)
      return [...m].sort((a, b) => b[1] - a[1])
    }
    console.log(`${hits.length} kit-rule hits`)
    for (const [k, n] of by((h) => h.rule)) console.log(`  ${String(n).padStart(5)}  ${k}`)
    console.log('by folder:')
    for (const [k, n] of by((h) => path.dirname(h.file).split(path.sep).slice(0, 4).join('/'))) console.log(`  ${String(n).padStart(5)}  ${k}`)
  } else {
    for (const h of hits) console.log(`${h.file}:${h.line}  [${h.rule}] ${h.message}\n    ${h.snippet}`)
    if (hits.length) console.log(`\n${hits.length} kit-rule hits — docs/design-system.md › The kit`)
  }
  process.exit(hits.length ? 1 : 0)
}
