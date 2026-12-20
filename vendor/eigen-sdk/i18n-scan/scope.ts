import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { parse } from 'svelte/compiler'
import ts from 'typescript'

/**
 * Which files must stay fully translated (no hard-coded person-visible text; see hardcoded-text.ts and
 * hardcoded-ts-text.ts), for any checkout: the core (src/lib/i18n/translated-scope.ts) and a module repo
 * (cli.ts). Structural only.
 *
 * Svelte: every `.svelte` file under the roots, minus the excluded paths (files no person sees).
 * TypeScript: the UI-facing `.ts` files, decided structurally:
 *  1. a `.ts` file under a `ui`, `components`, `shell` or `routes` directory, or
 *  2. a `.ts` file a scanned `.svelte` file imports directly (relative, or an alias the config resolves),
 * minus the excluded paths and the server-only code (server code and tool descriptions are read by
 * agents, not rendered).
 */
export type ExcludedPath = { path: string; reason: string }

export type I18nScopeConfig = {
  /** Repo-relative roots scanned for `.svelte` and UI `.ts` files ('.' = the whole checkout). Missing roots are skipped. */
  roots: readonly string[]
  /** Directory names never entered (besides dot-directories and node_modules). */
  skipDirs?: readonly string[]
  /** Why each excluded path is not person-visible. Directory prefixes end in `/`; `*` matches within a name. */
  excluded: readonly ExcludedPath[]
  /** UI `.ts` rule 2 never reaches these (repo-relative). */
  serverOnly: (rel: string) => boolean
  /** A non-relative import a Svelte file may use for a repo file (`$lib/x` → `src/lib/x`), else undefined. */
  alias?: (spec: string) => string | undefined
}

const UI_DIRS = new Set(['ui', 'components', 'shell', 'routes'])

function glob(rule: string): RegExp {
  const body = rule
    .split('*')
    .map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
    .join('[^/]*')
  // `*/x/` matches the directory anywhere; a plain rule matches from the root.
  if (rule.startsWith('*/')) return new RegExp(`(^|/)${body.slice('[^/]*/'.length)}`)
  if (rule.startsWith('*')) return new RegExp(`${body}$`)
  return new RegExp(`^${body}`)
}

export const isScannedTs = (f: string): boolean =>
  f.endsWith('.ts') &&
  !/\.(spec|test|e2e)\.ts$/.test(f) &&
  !f.endsWith('.d.ts') &&
  !/\.(spec|test)\.svelte\.ts$/.test(f)

/** The script blocks of a Svelte file, as one TS source (for import lookup only). */
function svelteScripts(source: string): string {
  const ast = parse(source, { modern: true })
  return [ast.module, ast.instance]
    .filter((s) => s !== null && s !== undefined)
    .map((s) => {
      const content = s.content as unknown as { start: number; end: number }
      return source.slice(content.start, content.end)
    })
    .join('\n')
}

export type I18nScope = {
  isExcluded(rel: string): boolean
  /** Every `.svelte` file that must be translated, repo-relative and sorted. */
  translatedFiles(): string[]
  /** The UI-facing `.ts` files (rules above), repo-relative and sorted. */
  uiTsFiles(): string[]
}

export function i18nScope(root: string, config: I18nScopeConfig): I18nScope {
  const excludeRes = config.excluded.map((e) => glob(e.path))
  const isExcluded = (rel: string) => excludeRes.some((re) => re.test(rel))
  const skip = new Set(['node_modules', ...(config.skipDirs ?? [])])

  function walk(dir: string, out: string[]): void {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (skip.has(entry.name) || entry.name.startsWith('.')) continue
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) walk(full, out)
      else out.push(path.relative(root, full).split(path.sep).join('/'))
    }
  }
  const allFiles = (): string[] => {
    const out: string[] = []
    for (const r of config.roots) {
      const full = path.join(root, r)
      if (existsSync(full) && statSync(full).isDirectory()) walk(full, out)
    }
    return out
  }
  const translatedFiles = () =>
    allFiles()
      .filter((f) => f.endsWith('.svelte') && !isExcluded(f))
      .sort()

  function resolveImport(fromFile: string, spec: string): string | undefined {
    let base: string
    const aliased = config.alias?.(spec)
    if (aliased !== undefined) base = path.join(root, aliased)
    else if (spec.startsWith('.')) base = path.join(root, path.dirname(fromFile), spec)
    else return undefined
    const candidates = [base, `${base}.ts`, path.join(base, 'index.ts')]
    if (base.endsWith('.js')) candidates.push(base.replace(/\.js$/, '.ts'))
    for (const c of candidates) {
      if (c.endsWith('.ts') && existsSync(c) && statSync(c).isFile()) return path.relative(root, c).split(path.sep).join('/')
    }
    return undefined
  }

  function uiTsFiles(): string[] {
    const ui = new Set<string>()
    for (const f of allFiles()) {
      if (!isScannedTs(f) || isExcluded(f) || config.serverOnly(f)) continue
      if (f.split('/').slice(0, -1).some((d) => UI_DIRS.has(d))) ui.add(f)
    }
    for (const f of translatedFiles()) {
      const info = ts.preProcessFile(svelteScripts(readFileSync(path.join(root, f), 'utf8')), true, true)
      for (const imp of info.importedFiles) {
        const target = resolveImport(f, imp.fileName)
        if (!target || !isScannedTs(target) || isExcluded(target) || config.serverOnly(target)) continue
        ui.add(target)
      }
    }
    return [...ui].sort()
  }

  return { isExcluded, translatedFiles, uiTsFiles }
}
