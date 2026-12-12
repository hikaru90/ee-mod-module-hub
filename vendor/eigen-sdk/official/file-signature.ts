/**
 * A file's format from its own signature (magic bytes), never from its name: the four formats a
 * model reads as is (PDF and the PNG, JPEG and WebP images). An SDK pure helper (brand on the SDK,
 * 2026-12-11): the assistant's attachments and Brand's guide upload use it; the core reads it through
 * src/lib/files/signature.ts, which re-exports this file. Imports nothing (the upload form uses it too).
 */
export const SIGNATURE_MIMES = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp'] as const
export type SignatureMime = (typeof SIGNATURE_MIMES)[number]

function startsWith(bytes: Uint8Array, signature: readonly number[], offset = 0): boolean {
  if (bytes.length < offset + signature.length) return false
  return signature.every((byte, i) => bytes[offset + i] === byte)
}

/** The format signature (magic bytes) of the four accepted formats; null for anything else. */
export function detectSignatureMime(bytes: Uint8Array): SignatureMime | null {
  if (startsWith(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d])) return 'application/pdf' // %PDF-
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'image/png'
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return 'image/jpeg'
  // RIFF....WEBP
  if (
    startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) &&
    startsWith(bytes, [0x57, 0x45, 0x42, 0x50], 8)
  ) {
    return 'image/webp'
  }
  return null
}
