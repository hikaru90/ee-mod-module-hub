import type { IslandProps } from '../../../contracts/official-module'

/**
 * What a module page's or embed's load hands the browser (page.ts, embed.ts), as types only: the
 * island components (module-embed*.svelte) read them from here, so the UI kit that re-exports
 * ModuleEmbed vendors no server-side host code.
 */
export type IslandPayload = {
  id: string
  version: string
  /** URL of the island's client entry (an `IslandClientEntry`). */
  client: string
  /** Stylesheet URLs, linked in the head. */
  css: string[]
  html: string
  head: string
  props: IslandProps
}

/** What `loadEmbed` returns: an island payload plus the embed's global name. */
export type EmbedPayload = IslandPayload & { embed: string }
