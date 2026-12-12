// Published by Drive (plan/phase-module-repos.md): the Drive rail's sections, which the Drive area's
// layout (in the core, so the repos page renders inside it) reads. Imports nothing; the SDK carries a
// byte copy in contracts/sdk/official/published/drive/ (published.spec).
/** The Drive rail's sections: the fixed ones, and one per source root (read-only source folders). */
export type DriveSection = 'overview' | 'mine' | 'shared' | 'messages' | 'archived' | 'trash' | 'github' | `source:${string}`

/**
 * Drive → GitHub: the GitHub repos plugin's settings (connecting repos with a
 * token) live inside Drive (owner, 2026-11-13). Its read-only copies are the
 * source root of `GITHUB_SOURCE`.
 */
export const GITHUB_PAGE = '/drive/github'
/** The Drive source id the GitHub repos module writes its copies as (its REPOS_DRIVE_SOURCE; the core never imports a module). */
export const GITHUB_SOURCE = 'repos'

/** The GitHub folder's button to the settings page: connect the first repo, or manage them. */
export function githubButtonLabel(connectedRepos: number): string {
  return connectedRepos === 0 ? 'Connect GitHub' : 'Manage repos'
}

/** A source root as the rail lists it (the server's SourceRootView): its id and where its tree starts. */
export type SourceSection = { source: string; href: string }

/** The rail section of a source root. */
export const sourceSection = (source: string): DriveSection => `source:${source}`

/** Where a folder or file path starts (the server's PathRoot.href) → the section it belongs to. */
const SECTION_OF_ROOT: Record<string, DriveSection> = {
  '/drive': 'mine',
  '/drive?origin=mine': 'mine',
  '/drive/shared': 'shared',
  '/messages': 'messages',
}

const SECTION_OF_PAGE: Record<string, DriveSection> = {
  '/drive/shared': 'shared',
  '/drive/messages': 'messages',
  '/drive/archived': 'archived',
  '/drive/trash': 'trash',
}

/**
 * The current rail section: a section page by its path (and `?origin=mine` on `/drive`);
 * a folder or file by the root of its path (whose tree it is in, as the server decided) —
 * a source root's tree is that source's section.
 */
export function driveSection(pathname: string, rootHref: string | null, sources: readonly SourceSection[], search = ''): DriveSection | null {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path === '/drive') {
    const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
    return params.get('origin') === 'mine' ? 'mine' : 'overview'
  }
  const own = SECTION_OF_PAGE[path]
  if (own) return own
  // The settings belong to the GitHub folder once it exists; before, to the "Connect GitHub" entry.
  if (path === GITHUB_PAGE) return sources.some((s) => s.source === GITHUB_SOURCE) ? sourceSection(GITHUB_SOURCE) : 'github'
  if (path.startsWith('/drive/folder/') || path.startsWith('/drive/file/')) {
    if (rootHref === null) return null
    const section = SECTION_OF_ROOT[rootHref]
    if (section) return section
    const source = sources.find((s) => s.href === rootHref)
    if (source) return sourceSection(source.source)
    throw new Error(`Drive path root ${rootHref} belongs to no section`)
  }
  return null
}
