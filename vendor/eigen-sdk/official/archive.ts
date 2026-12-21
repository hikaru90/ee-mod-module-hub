import type { OfficialModuleContext } from './module'

/**
 * Appended (coreApi 1.15.0, plan/phase-business-ledger.md A1): the company's GoBD archive as an
 * official module uses it. A module is a client of the archive with no delete and no update verb: it
 * archives bytes (`put`), reads back what IT archived (`get`, `find`) and links them (`link`).
 * Corrections, voiding, holds and settings are a person's, through the archive tools.
 *
 * The host records the module as the source ({kind:'module', moduleId, ref}), as who decided the
 * retention class ({by:'module', moduleId}) and as the actor of the ledger event (kind 'service',
 * the module's name). `put` is part of the Professional plan (the same refusal as `ctx.plan`'s
 * `ledger`: a `plan_limit` KernelError); reading is never refused by the plan.
 */

/** Retention classes that are archived (the core's src/lib/server/archive/types.ts ARCHIVED_CLASSES). */
export type ArchiveRetentionClass = 'voucher' | 'business_letter' | 'books' | 'tax_other'

export type ArchiveDocType =
  | 'invoice_in'
  | 'invoice_out'
  | 'credit_note'
  | 'receipt'
  | 'bank_statement'
  | 'contract'
  | 'offer'
  | 'order'
  | 'order_confirmation'
  | 'complaint'
  | 'letter_in'
  | 'letter_out'
  | 'payroll'
  | 'assessment_notice'
  | 'tax_return'
  | 'annual_statement'
  | 'procedure_doc'
  | 'other'

/** What is known about a document (amounts as strings with two decimals, dates YYYY-MM-DD). */
export type ArchiveDocumentMetadata = {
  docType: ArchiveDocType
  direction?: 'in' | 'out' | 'internal'
  counterparty?: { name: string; vatId?: string; contactId?: string }
  /** Starts the retention period together with the receipt year (whichever is later). */
  documentDate?: string
  number?: string
  currency?: string
  amounts?: { rate: string; net: string; tax: string; gross: string }[]
  dueDate?: string
  tags?: string[]
  note?: string
}

export type ModuleArchivePutInput = {
  bytes: Uint8Array
  filename: string
  mime: string
  retentionClass: ArchiveRetentionClass
  metadata: ArchiveDocumentMetadata
  /** The module's own reference to what it archived (an invoice id): kept as the document's source. */
  ref: string
}

export type ModuleArchivePutResult = {
  documentId: string
  /** A-YYYY-NNNNNN */
  number: string
  /** YYYY-12-31 of the year the retention period ends. */
  retainUntil: string
  /** The same bytes were archived before: that document, nothing new. */
  existing: boolean
}

export type ModuleArchivedDocument = {
  id: string
  number: string
  originalSha256: string
  filename: string
  mime: string
  size: number
  /** The module's `ref` it was archived with. */
  ref: string
  retentionClass: ArchiveRetentionClass
  receivedAt: string
  documentDate: string | null
  retainUntil: string
  status: 'active' | 'voided'
  voidReason: string | null
  metadata: ArchiveDocumentMetadata
  createdAt: string
}

export type ModuleArchiveFind = { q?: string; year?: number; docType?: ArchiveDocType; limit?: number; cursor?: string }

/** The archive as one module sees it: no delete, no update. */
export type ModuleArchive = {
  put(input: ModuleArchivePutInput): Promise<ModuleArchivePutResult>
  /** One document this module archived; null for any other (or none). */
  get(id: string): Promise<ModuleArchivedDocument | null>
  /** The documents this module archived, newest first (limit 1–100, default 50). */
  find(query?: ModuleArchiveFind): Promise<{ items: ModuleArchivedDocument[]; nextCursor: string | null }>
  /** Links a document this module archived to archive:<uuid>, mail:<id>, drive:<id> or acc:booking:<id>. */
  link(id: string, toRef: string, relation: string): Promise<{ linkId: string }>
}

/** The host's archive service: every call names the module (archiveOf binds it). */
export type HostArchive = {
  put(moduleId: string, input: ModuleArchivePutInput): Promise<ModuleArchivePutResult>
  get(moduleId: string, id: string): Promise<ModuleArchivedDocument | null>
  find(moduleId: string, query: ModuleArchiveFind): Promise<{ items: ModuleArchivedDocument[]; nextCursor: string | null }>
  link(moduleId: string, id: string, toRef: string, relation: string): Promise<{ linkId: string }>
}

/** What the host adds to a module's context for this service. */
export type WithArchive = { archive: HostArchive }

/** The archive of this module's context; throws when the host injected none. */
export function archiveOf(ctx: OfficialModuleContext): ModuleArchive {
  const s = (ctx as OfficialModuleContext & Partial<WithArchive>).archive
  if (!s) throw new Error(`module ${ctx.moduleId}: its context has no archive (the core's module host injects ctx.archive)`)
  return {
    put: (input) => s.put(ctx.moduleId, input),
    get: (id) => s.get(ctx.moduleId, id),
    find: (query = {}) => s.find(ctx.moduleId, query),
    link: (id, toRef, relation) => s.link(ctx.moduleId, id, toRef, relation),
  }
}
