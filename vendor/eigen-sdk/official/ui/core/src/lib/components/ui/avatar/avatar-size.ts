/**
 * The avatar sizes (owner 2026-12-21, The kit): sm 24 (inline, chips, dense lists), default 32 (rows, the
 * sidebar, comments), lg 48 (a person's header, cards), xl 96 (the profile). Nothing in between.
 * A .ts file, not the component's module script: TypeScript files read a .svelte file's default export only.
 */
export type AvatarSize = 'sm' | 'default' | 'lg' | 'xl'
export const AVATAR_PX: Record<AvatarSize, number> = { sm: 24, default: 32, lg: 48, xl: 96 }
