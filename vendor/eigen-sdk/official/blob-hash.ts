import { createHash } from 'node:crypto'

/**
 * The blob store's content hash (blobs.ts holds the store's shapes). Its own entry,
 * `eigen-sdk/official/blob-hash` (node only, needs node:crypto), so the barrel stays browser-safe.
 */

/** The SHA-256 of bytes, hex: the name a blob is stored under. */
export function sha256Hex(bytes: Uint8Array): string {
  return createHash('sha256').update(bytes).digest('hex')
}
