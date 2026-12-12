// Published by Drive (plan/phase-module-repos.md): the types of its port `drive.files`
// (`drive.side-files`' and `drive.source-writer`'s are the SDK's drive-source.ts). Imports nothing; the SDK
// carries a byte copy in contracts/sdk/official/published/drive/ (published.spec).

/** Who acts in Drive: a person, or an agent/module by its id. */
export type DriveActor = { kind: 'user'; userId: string } | { kind: 'agent'; id: string }

/** Why Drive refused (DriveError's code). */
export type DriveErrorCode =
  | 'not_found'
  | 'forbidden'
  | 'invalid'
  | 'too_large'
  | 'locked'
  | 'conflict'
  | 'unavailable'
  | 'upstream'
  | 'busy'

/** A Drive item as the core reads it (a subset of Drive's ItemView). */
export type DriveItemSummary = {
  type: 'folder' | 'file'
  id: string
  name: string
  parentId: string | null
  ownerId: string
  size?: number
  mime?: string
}

/** One grant entry on a Drive item. */
export type DriveGrantEntry = {
  subject:
    | { kind: 'user'; userId: string }
    | { kind: 'group'; groupId: string }
    | { kind: 'company' }
  level: 'view' | 'edit' | 'manage'
}

/** A read-only source root (e.g. GitHub) as the Drive rail lists it. */
export type DriveSourceRootView = { source: string; folderId: string; name: string; href: string }

/**
 * `drive.files`: the live Drive as the core uses it: Memory's documents (Markdown files in their
 * owner's My drive), Messages' attachments and presence, and the Drive area's header (its layout
 * stays in the core so the repos page at /drive/github renders inside it). Every call runs Drive's
 * own access checks as `actor`; a refusal is a Drive error whose code `errorCode` reads.
 */
export type DriveFilesPort = {
  createDocument(
    actor: DriveActor,
    folderId: string | null,
    kind: 'md',
    name: string,
    content: string,
  ): Promise<DriveItemSummary>
  readText(actor: DriveActor, fileId: string): Promise<{ content: string }>
  writeText(actor: DriveActor, fileId: string, content: string): Promise<unknown>
  rename(actor: DriveActor, type: 'folder' | 'file', id: string, name: string): Promise<DriveItemSummary>
  setGrants(
    actor: DriveActor,
    type: 'folder' | 'file',
    id: string,
    entries: DriveGrantEntry[],
  ): Promise<unknown>
  moveToTrash(actor: DriveActor, type: 'folder' | 'file', id: string): Promise<void>
  createFolder(actor: DriveActor, parentId: string | null, name: string): Promise<DriveItemSummary>
  /** Uploads as `actor`; a name already in the folder keeps both. */
  upload(
    actor: DriveActor,
    folderId: string | null,
    file: { name: string; bytes: Uint8Array; mime: string | null },
  ): Promise<DriveItemSummary>
  fileInfo(actor: DriveActor, fileId: string): Promise<{ file: DriveItemSummary }>
  readFile(actor: DriveActor, fileId: string): Promise<{ file: { mime: string }; bytes: Uint8Array }>
  folderInfo(actor: DriveActor, folderId: string): Promise<DriveItemSummary>
  /** Bytes the company's files take on disk. */
  storageBytes(): Promise<number>
  /** The read-only source roots `actor` may open (Drive rail sections). */
  sourceRoots(actor: DriveActor): Promise<DriveSourceRootView[]>
  /**
   * Where the path of the folder or file `id` starts for `actor` (`href`: My drive `/drive`, Shared
   * with me, Messages, or a source root's folder): the rail's current section on a folder or file page.
   */
  pathRoot(actor: DriveActor, type: 'folder' | 'file', id: string): Promise<{ label: string; href: string }>
  /** `err`'s Drive error code, or null when `err` is not a Drive refusal. */
  errorCode(err: unknown): DriveErrorCode | null
}
