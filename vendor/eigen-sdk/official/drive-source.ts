/**
 * Drive's port `drive.source-writer` as a source module sees it (plan/phase-module-releases.md §11,
 * plan/github-drive.md §5): how a source module (GitHub repos) writes its read-only copies into
 * Drive. A wire format between two modules, so it lives in the SDK, never in either module: Drive
 * provides it, repos consumes it (`ctx.ports.get<DriveSourceWriterPort>('drive.source-writer')`).
 * Moved here from the core's src/lib/ports/drive.ts, which re-exports it; when Drive moves onto the
 * SDK its `published/ports.ts` takes these types over (and this file re-exports that copy).
 *
 * Everything written through it is a "source item": read-only for every person and agent (only
 * sharing stays with owner/admins), visible to the whole company through a view grant on the source
 * root, excluded from archive suggestions, the git-native data repo and backups.
 *
 * Items are addressed by the source's own stable keys, never by Drive ids or names: Drive has no
 * unique (parent, name), so it keeps the key → item map (`drive_source_items`). Keys are opaque
 * strings chosen by the source, e.g. `repo:123456`, `repo:123456/Overview.md`.
 *
 * Imports nothing: vendorable as is.
 */

/** The plugin id, stored as `drive_folder.source` / `drive_file.source`. */
export type DriveSourceId = string

export type DriveSourceRoot = {
  source: DriveSourceId
  /** Drive folder id of the root ("GitHub"). */
  folderId: string
  /** Name shown in the Drive rail and the path. */
  name: string
}

export type DriveSourceItem = {
  key: string
  kind: 'folder' | 'file'
  /** Drive folder or file id. */
  itemId: string
  /** The parent's key; null for items directly under the root. */
  parentKey: string | null
  /** sha256 of the file's bytes; null for folders. */
  contentSha: string | null
}

type DriveSourceItemLocation = {
  key: string
  /** The parent's key; null for items directly under the root. */
  parentKey: string | null
  name: string
}

/** One item in an atomic source-writer batch. Parents precede their children. */
export type DriveSourceBatchItem = DriveSourceItemLocation &
  (
    | { kind: 'folder' }
    | { kind: 'text'; content: string }
    | { kind: 'bytes'; bytes: Uint8Array; mime: string }
  )

export type DriveSourcePort = {
  /**
   * Creates the source's root folder on first use (with the company-wide
   * view grant) or renames it; returns it either way. Idempotent.
   */
  ensureRoot(source: DriveSourceId, name: string): Promise<DriveSourceRoot>

  /**
   * Creates or renames/moves a folder addressed by `key`. `name` must not
   * contain `/` (Drive's rule); the parent must already exist (null = root).
   * Returns the Drive folder id.
   */
  upsertFolder(source: DriveSourceId, key: string, parentKey: string | null, name: string): Promise<string>

  /**
   * Creates or updates a text file (stored as `text/markdown`, no Drive
   * revisions). Writes a blob and touches `updatedAt` only when the content's
   * sha256 differs from the stored one. Returns the file id and whether it
   * changed.
   */
  upsertText(
    source: DriveSourceId,
    key: string,
    parentKey: string | null,
    name: string,
    content: string,
  ): Promise<{ fileId: string; changed: boolean }>

  /**
   * Creates or updates a binary or text file with an explicit MIME type (no
   * Drive revisions). Content, names and parents change idempotently, exactly
   * as for upsertText.
   */
  upsertBytes(
    source: DriveSourceId,
    key: string,
    parentKey: string | null,
    name: string,
    bytes: Uint8Array,
    mime: string,
  ): Promise<{ fileId: string; changed: boolean }>

  /**
   * Creates or updates a batch in one transaction (about 500 items per sync
   * batch). Items are applied in order, so parents precede their children.
   * Any failure rolls back the whole batch.
   */
  upsertMany(source: DriveSourceId, items: DriveSourceBatchItem[]): Promise<void>

  /**
   * Deletes for good every item whose key equals `keyPrefix` or starts with
   * `keyPrefix + '/'` (derived data: nothing goes to the trash). Returns how
   * many items were removed.
   */
  remove(source: DriveSourceId, keyPrefix: string): Promise<number>

  /**
   * Items of the source (the root excluded), optionally only the item at
   * `keyPrefix` and its descendants. Used to reconcile one repo at a time.
   */
  list(source: DriveSourceId, keyPrefix?: string): Promise<DriveSourceItem[]>
}


/** `drive.source-writer`: the writer plus a scratch directory under Drive's storage. */
export type DriveSourceWriterPort = DriveSourcePort & {
  /**
   * `<Drive storage dir>/<name>`: where a source keeps temporary files (the repos sync streams
   * GitHub tarballs into `github-tarballs`). Throws when Drive storage is not configured.
   */
  scratchDir(name: string): string
}

// ── wave 5 groundwork (messages on the SDK, appended): Drive's upload limits ─────────────────────
// Core-owned (Drive, the Messages composer and the Drive area's header read them); moved here from
// src/lib/server/drive-files/limits.ts, which re-exports them.

/** The limit of one request body: 100 MB unless DRIVE_MAX_UPLOAD_BYTES says otherwise. */
export const DEFAULT_MAX_UPLOAD_BYTES = 100 * 1024 * 1024

/** The largest Drive file (wish 39774b9d): 5 GB; bigger files are sent in parts. */
export const DEFAULT_MAX_FILE_BYTES = 5 * 1024 ** 3

/** DRIVE_MAX_FILE_BYTES when set (a positive whole number, never below the request limit), else 5 GB. */
export function resolveMaxFileBytes(env: Record<string, string | undefined>): number {
  const raw = env.DRIVE_MAX_FILE_BYTES?.trim()
  const n = raw ? Number(raw) : DEFAULT_MAX_FILE_BYTES
  if (raw && (!/^\d+$/.test(raw) || !Number.isSafeInteger(n) || n <= 0))
    throw new Error(`DRIVE_MAX_FILE_BYTES must be a positive whole number of bytes, got "${raw}"`)
  const request = resolveMaxUploadBytes(env)
  if (n < request)
    throw new Error(`DRIVE_MAX_FILE_BYTES (${n}) is below DRIVE_MAX_UPLOAD_BYTES (${request}); a Drive file must fit at least one request`)
  return n
}

/** DRIVE_MAX_UPLOAD_BYTES when set (must be a positive integer, else refuse), else 100 MB. */
export function resolveMaxUploadBytes(env: Record<string, string | undefined>): number {
  const raw = env.DRIVE_MAX_UPLOAD_BYTES?.trim()
  if (!raw) return DEFAULT_MAX_UPLOAD_BYTES
  const n = Number(raw)
  if (!Number.isSafeInteger(n) || n <= 0)
    throw new Error(`DRIVE_MAX_UPLOAD_BYTES must be a positive whole number of bytes, got "${raw}"`)
  return n
}

/** A byte count as people read it (Drive's header, size errors). */
export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`
  const units = ['KB', 'MB', 'GB', 'TB']
  let v = n / 1024
  let i = 0
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024
    i++
  }
  return `${v >= 10 ? Math.round(v) : v.toFixed(1)} ${units[i]}`
}

// ── appended (brand on the SDK): Drive's port `drive.side-files` ───────────────────────────────
// Moved here from the core's src/lib/ports/drive.ts (which re-exports them), like the source writer:
// Brand › Social keeps its uploads in a side area, `ctx.ports.get<DriveSideFilesPort>('drive.side-files')`.

/** Areas next to Drive's own files that another module keeps its files in (export and backup cover them). */
export type DriveSideArea = 'brand-social'

/** One area's files: sealed at rest with Drive's key, addressed by the SHA-256 of their bytes. */
export type DriveSideFileStore = {
  put(bytes: Uint8Array): Promise<{ sha256: string; size: number }>
  get(sha256: string): Promise<Uint8Array>
  remove(sha256: string): Promise<void>
}

/**
 * Areas whose files follow Settings → Drive storage (the disk, or the company's S3 bucket under
 * `<prefix>/<area>/`): `mail-assets`, the images and fonts marketing mail links to publicly.
 */
export type DriveLiveSideArea = 'mail-assets'

/** `drive.side-files`. Both throw when Drive storage (or its key) is not configured, never a default. */
export type DriveSideFilesPort = {
  /** `<Drive storage dir>/<area>` as a file store (one per area, built on first use). */
  store(area: DriveSideArea): DriveSideFileStore
  /**
   * A live area's store: like `store`, but on the backend Settings → Drive storage chose (disk or
   * the company's bucket, reads falling back to the disk), with the plan's storage limit. Drive's
   * blob sweep never touches it; the area's owner removes its own bytes.
   */
  liveStore(area: DriveLiveSideArea): DriveSideFileStore
  /** Drive's upload limit in bytes (DRIVE_MAX_UPLOAD_BYTES, else Drive's default). */
  maxUploadBytes(): number
}
