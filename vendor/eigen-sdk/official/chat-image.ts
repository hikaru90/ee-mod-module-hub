import type { OfficialModuleContext } from './module'

/**
 * Chat images (Messages attachments, call chat pastes; wish bda5c6b4) for official modules. The
 * limits and the size sentence are pure and live here (src/lib/server/images/chat-image.ts re-exports
 * them); the compression itself (sharp: EXIF rotation, long edge, WebP) stays the core's and is reached
 * with `chatImagesOf(ctx).compress` (the host injects `ctx.chatImages`; fails loud without one).
 */

/** The largest image accepted in a chat, before compression. */
export const MAX_CHAT_IMAGE_UPLOAD_BYTES = 25 * 1024 * 1024

const COMPRESSIBLE = /^image\/(png|jpe?g|webp|avif)$/i

export type ChatImageFile = { name: string; mime: string | null; bytes: Uint8Array }

/** A still raster image the core re-encodes (PNG, JPEG, WebP, AVIF); GIF, SVG and the rest pass untouched. */
export function isCompressibleChatImage(mime: string | null): boolean {
  return mime !== null && COMPRESSIBLE.test(mime)
}

export function chatImageTooLargeMessage(name: string, size: number): string {
  const mb = (n: number) => `${Math.round((n / 1024 / 1024) * 10) / 10} MB`
  return `“${name}” is ${mb(size)}; an image in a chat can be at most ${mb(MAX_CHAT_IMAGE_UPLOAD_BYTES)}.`
}

export type ModuleChatImages = {
  /** The normalised image, or the input itself when it is not compressible or would not shrink. */
  compress(file: ChatImageFile): Promise<ChatImageFile>
}

/** What the host adds to a module's context for this service. */
export type WithChatImages = { chatImages: ModuleChatImages }

/** The chat-image service of this module's context; throws when the host injected none. */
export function chatImagesOf(ctx: OfficialModuleContext): ModuleChatImages {
  const chatImages = (ctx as OfficialModuleContext & Partial<WithChatImages>).chatImages
  if (!chatImages) throw new Error(`module ${ctx.moduleId}: its context has no chat-image service (the core's module host injects ctx.chatImages)`)
  return chatImages
}
