import type { OfficialModuleContext } from './module'

/**
 * Office documents as an official module reads them (drive step 2, plan/phase-module-repos.md): the
 * format facts (kinds, MIME types, signatures; moved here from src/lib/office/kinds.ts, which
 * re-exports them) and the core's readers as a service. The readers stay core — text extraction
 * (src/lib/office/text.ts) and PDF page images (pdf.js on @napi-rs/canvas) — because chat
 * attachments, the LLM client and Brand use them with Drive switched off.
 *
 * The office formats the Drive opens with its own viewers and editors
 * (plan/phase-office-files.md): PDF, Word (.docx), PowerPoint (.pptx), Excel
 * (.xlsx, and the macro-enabled .xlsm, which is the same SpreadsheetML and
 * opens as `xlsx`), and — read-only, through a conversion — the spreadsheet
 * formats that are not OOXML: Excel 97–2003 (.xls) and OpenDocument (.ods).
 * Shared by the browser (viewers) and the server (saves, text for agents).
 */

export type OfficeKind = 'pdf' | 'docx' | 'pptx' | 'xlsx' | 'xls' | 'ods'

export const OFFICE_KINDS: readonly OfficeKind[] = ['pdf', 'docx', 'pptx', 'xlsx', 'xls', 'ods']

export const isOfficeKind = (kind: string): kind is OfficeKind =>
  (OFFICE_KINDS as readonly string[]).includes(kind)

/** Formats shown through a conversion and never saved in place (an editable .xlsx copy is made instead). */
export const READ_ONLY_OFFICE_KINDS: readonly OfficeKind[] = ['xls', 'ods']

/** A macro-enabled Excel workbook (.xlsm): edited like .xlsx, its VBA project kept byte for byte and never run. */
export const XLSM_MIME = 'application/vnd.ms-excel.sheet.macroEnabled.12'

export const OFFICE_MIME: Record<OfficeKind, string> = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  xls: 'application/vnd.ms-excel',
  ods: 'application/vnd.oasis.opendocument.spreadsheet',
}

/** How people call the format in sentences ("not a PDF", "PowerPoint … not supported yet"). */
export const OFFICE_LABEL: Record<OfficeKind, string> = {
  pdf: 'PDF',
  docx: 'Word document',
  pptx: 'PowerPoint deck',
  xlsx: 'Excel workbook',
  xls: 'Excel 97–2003 workbook',
  ods: 'OpenDocument spreadsheet',
}

/**
 * Whether `bytes` start like a file of this format: "%PDF-" (ISO 32000
 * §7.5.2), the Compound File header of a BIFF .xls ([MS-CFB] §2.2), or a
 * ZIP local file header (OPC packages, ECMA-376 Part 2; ODF packages). A
 * format fact that keeps a viewer from saving garbage under the wrong name;
 * the parsers do the real validation.
 */
export function hasOfficeSignature(kind: OfficeKind, bytes: Uint8Array): boolean {
  const starts = (sig: number[]) => sig.every((b, i) => bytes[i] === b)
  if (kind === 'pdf') return starts([0x25, 0x50, 0x44, 0x46, 0x2d])
  if (kind === 'xls') return starts([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])
  return starts([0x50, 0x4b, 0x03, 0x04])
}

/** A format that can't do `what` yet (its milestone has not landed). Thrown, never swallowed. */
export class OfficeNotSupportedError extends Error {
  constructor(
    readonly kind: OfficeKind,
    readonly what: string,
  ) {
    super(`${OFFICE_LABEL[kind]}: ${what} is not supported yet.`)
    this.name = 'OfficeNotSupportedError'
  }
}

// ── The core's readers ──

export type ModuleDocuments = {
  /**
   * An office file's text for agents and the Brain: structure kept as Markdown where the format has
   * it (headings, lists, tables, one section per page/slide). A format without it throws
   * OfficeNotSupportedError; .xls/.ods are converted to .xlsx first.
   */
  extractText(kind: OfficeKind, bytes: Uint8Array): Promise<string>
  /** A PDF's pages as JPEGs (for a vision model that reads images but no PDF). Too many pages → a loud error. */
  pdfPageImages(bytes: Uint8Array): Promise<Buffer[]>
}

/** What the host adds to a module's context for this service. */
export type WithDocuments = { documents: ModuleDocuments }

/** The document readers of this module's context; throws when the host injected none. */
export function documentsOf(ctx: OfficialModuleContext): ModuleDocuments {
  const documents = (ctx as OfficialModuleContext & Partial<WithDocuments>).documents
  if (!documents) throw new Error(`module ${ctx.moduleId}: its context has no document readers (the core's module host injects ctx.documents)`)
  return documents
}

// ── drive step 4 (appended): Memory's documents that are Drive files ───────────────────────────
/**
 * Memory (core) keeps documents whose bytes are Drive files (`memory_document.drive_file_id`). Drive
 * asks after a save whether a file is one, and Memory re-reads it (its lexical index) off the save's
 * response — the core's text-files service, as the file's owner (their RLS session).
 */
export type ModuleMemoryDocuments = {
  /** Whether a Memory document of `ownerId` is this Drive file. */
  isMemoryDocument(fileId: string, ownerId: string): Promise<boolean>
  /** Re-reads the document's text after it changed in Drive; a file that is no Memory document is left alone. */
  reindexMemoryDocument(fileId: string, ownerId: string): Promise<void>
}

/** What the host adds to a module's context for Memory's documents. */
export type WithMemoryDocuments = { memoryDocuments: ModuleMemoryDocuments }

/** Memory's documents of this module's context; throws when the host injected none. */
export function memoryDocumentsOf(ctx: OfficialModuleContext): ModuleMemoryDocuments {
  const m = (ctx as OfficialModuleContext & Partial<WithMemoryDocuments>).memoryDocuments
  if (!m) throw new Error(`module ${ctx.moduleId}: its context has no Memory documents (the core's module host injects ctx.memoryDocuments)`)
  return m
}
