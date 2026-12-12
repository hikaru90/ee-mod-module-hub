import { z } from 'zod'
import type { OfficialModuleContext } from './module'

/**
 * The company's blob store as an official module uses it (drive step 2, plan/phase-module-repos.md):
 * content-addressed bytes, sealed at rest under a key derived from TENANT_MASTER_KEY, on the server's
 * disk or in the company's S3 bucket (Settings → Drive storage). The store, its key, the S3 settings
 * and the copy job are the core's (src/lib/server/drive-files/): the company export, profile pictures
 * and the company logo read the same stores. A module never sees the key, the master key or the S3
 * secret; it gets stores, the storage admin and the sandboxed-view tokens through `blobsOf(ctx)`.
 *
 * The shapes and the pure S3-settings parser live here; the core re-exports them, so core and module
 * share one definition. `diskBlobStore` in test-kernel.ts is the specs' double (plain, not sealed).
 */

export type BlobStore = {
  /** Stores the bytes (once per content, sealed) and returns the SHA-256 of the plaintext. */
  put(bytes: Uint8Array): Promise<{ sha256: string; size: number; created: boolean }>
  /** The plaintext bytes (unsealed). */
  get(sha256: string): Promise<Uint8Array>
  /** The plaintext bytes as a stream (unsealed chunk by chunk; the stream errors at its end if the blob was changed). */
  stream(sha256: string): AsyncIterable<Uint8Array>
  has(sha256: string): Promise<boolean>
  remove(sha256: string): Promise<void>
  /** Every stored blob with when it was last written or re-put (a put of stored bytes refreshes it). */
  list(): Promise<Array<{ sha256: string; modifiedAt: Date }>>
  /**
   * Removes the blob only while its time is still before `before`; true when
   * it removed it. A put racing the removal either refreshes the blob first
   * (it stays) or finds it gone and writes it again.
   */
  removeIfOlderThan(sha256: string, before: Date): Promise<boolean>
}

/**
 * Bytes on their way into the store (an upload streamed from its request):
 * hashed as they arrive and kept in <root>/staging, sealed under a one-off key
 * that lives only in this object, so they are never on disk in the clear.
 * Nothing is in the store until `commit`; whoever stages must commit or
 * discard (a process that dies leaves a .part file behind, unreadable).
 */
export type StagedBlob = {
  /** The SHA-256 of the plaintext: the name it is stored under. */
  readonly sha256: string
  readonly size: number
  /** Moves the bytes into the store, sealed under the Drive key, streamed (bytes already stored: refreshes that blob). Once. */
  commit(): Promise<{ created: boolean }>
  /** Every plaintext byte at once, for the few readers that need them all (a photo's recorded date). */
  read(): Promise<Uint8Array>
  /** Throws the staged bytes away; after commit there is nothing left to throw away. */
  discard(): Promise<void>
}

/** A blob store that also takes bytes as a stream (Drive uploads: memory stays flat whatever the file's size). */
export type StagingBlobStore = BlobStore & {
  stage(source: AsyncIterable<Uint8Array>): Promise<StagedBlob>
}

/** The staging folder under a store root (a sweep clears what a dead upload left there). */
export const STAGING_DIR = 'staging'


// ── S3 settings (Settings → Drive storage) ──

/** The settings a person types (secret null: keep the saved one). */
export type S3Settings = {
  bucket: string
  region: string
  endpoint: string | null
  prefix: string
  pathStyle: boolean
  accessKeyId: string
  secretAccessKey: string | null
}

const blankToNull = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? null : v)

export const s3SettingsInput = z
  .object({
    bucket: z.string().trim().min(3).max(255).describe('The bucket name.'),
    region: z.string().trim().min(1).max(64).describe('The bucket region (e.g. eu-central-1; for Hetzner fsn1, nbg1 or hel1; for R2 "auto").'),
    endpoint: z
      .preprocess(blankToNull, z.string().trim().url().refine((u) => u.startsWith('https://'), 'The endpoint must be an https:// URL').nullable())
      .optional()
      .describe('The S3 API endpoint for a non-AWS provider (Hetzner, R2, MinIO). Omit for AWS S3.'),
    prefix: z.string().trim().max(200).optional().describe('A folder inside the bucket for this company (optional).'),
    path_style: z.boolean().optional().describe('Path-style addressing (MinIO and some providers need it). Default false.'),
    access_key_id: z.string().trim().min(1).max(256),
    secret_access_key: z
      .preprocess(blankToNull, z.string().min(1).max(512).nullable())
      .optional()
      .describe('The secret access key. Omit to keep the saved one. Never shown again.'),
  })
  .strict()

export function parseS3Settings(input: unknown): S3Settings {
  const i = s3SettingsInput.parse(input)
  return {
    bucket: i.bucket,
    region: i.region,
    endpoint: i.endpoint ?? null,
    prefix: (i.prefix ?? '').replace(/^\/+|\/+$/g, ''),
    pathStyle: i.path_style ?? false,
    accessKeyId: i.access_key_id,
    secretAccessKey: i.secret_access_key ?? null,
  }
}

export type CopyState = 'idle' | 'running' | 'done' | 'failed'

/** What a read of the storage settings shows: never the secret, sealed or not. */
export type DriveStorageView = {
  backend: 'local' | 's3'
  s3: { bucket: string; region: string; endpoint: string | null; prefix: string; pathStyle: boolean; accessKeyId: string; hasSecret: true; updatedBy: string | null; updatedAt: string } | null
  copy: { state: CopyState; total: number; copied: number; skipped: number; failed: number; error: string | null; startedAt: string | null; finishedAt: string | null }
}

export type DriveStorageAdmin = {
  get(): Promise<DriveStorageView>
  /** A round trip against typed settings (blank secret: the saved one) or, with none, the saved settings. */
  test(settings: S3Settings | null): Promise<{ ok: true; bytes: number; bucket: string }>
  /** Tests, then saves and switches new writes to S3. A failing test saves nothing. */
  setS3(settings: S3Settings, author: string): Promise<DriveStorageView>
  /** Starts (or resumes) copying the disk blobs into the bucket; returns at once with the status. */
  startCopy(): Promise<DriveStorageView>
}

// ── Sandboxed views (rendered HTML in Drive) ──

export type ViewScope = {
  userId: string
  /** The folder whose files the page may load; null for a top-level file (only itself). */
  folderId: string | null
  /** The HTML file the page was opened for, and its name (the path that serves it, even without access to its folder). */
  fileId: string
  fileName: string
}

/** Short-lived capabilities for a rendered HTML page (/api/drive/view/<token>/…), signed by the core. */
export type ModuleViewTokens = {
  /** How long a token lives. */
  ttlMs: number
  mint(scope: ViewScope, now: number): string
  /** The token's scope, or null (malformed, forged or expired). */
  read(token: string, now: number): (ViewScope & { expiresAt: number }) | null
  /** Where the file page's frame points: the token, then the file's own name. */
  url(scope: ViewScope, now?: number): string
  /** The sandbox headers a rendered page and its files go out with. */
  headers(origin: string, token: string): Record<string, string>
}

// ── The service ──

export type ModuleBlobs = {
  /** Drive's storage root on this server (DRIVE_STORAGE_DIR, else $EE_STATE_DIR/drive); loud when neither is set. */
  storageDir(): string
  /** Drive's own store: the disk, or the company's bucket once S3 is saved (reads fall back to the disk while copying). */
  driveStore(): StagingBlobStore
  /** A side area's store next to Drive's files, routed like Drive's own (S3 once saved). */
  areaStore(area: string): StagingBlobStore
  /** A side area's store on this server's disk only (<storage>/<area>), sealed under the Drive key. */
  diskAreaStore(area: string): StagingBlobStore
  /** Seals the blobs a folder holds that were written before Drive sealed at rest (startup pass). */
  sealPlainBlobs(dir: string): Promise<{ sealed: number; alreadySealed: number; state: 'sealing' | 'sealed' }>
  /** Settings → Drive storage: where the bytes live, the S3 test/save and the copy job. */
  storageAdmin(): DriveStorageAdmin
  viewTokens: ModuleViewTokens
}

/** What the host adds to a module's context for this service. */
export type WithBlobs = { blobs: ModuleBlobs }

/** The blob service of this module's context; throws when the host injected none. */
export function blobsOf(ctx: OfficialModuleContext): ModuleBlobs {
  const blobs = (ctx as OfficialModuleContext & Partial<WithBlobs>).blobs
  if (!blobs) throw new Error(`module ${ctx.moduleId}: its context has no blob service (the core's module host injects ctx.blobs)`)
  return blobs
}
