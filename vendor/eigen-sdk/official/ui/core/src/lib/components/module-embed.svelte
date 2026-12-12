<script lang="ts">
  import type { EmbedPayload } from '../module-host/embed-payload'
  import ModuleEmbedIsland from './module-embed-island.svelte'

  /**
   * One official module's embed inside a host page (plan/phase-module-releases.md §11). `embed` is
   * what the host's load got from `loadEmbed(event, '<id>.<name>')`: null (module not loaded or
   * switched off) renders nothing, like a switched-off plugin. `props` (a module page placing another
   * module's embed, e.g. Messages placing `calls.call-button` with `{ kind, contextId }`) reach the
   * embed as fields of its `data` once the island mounts; the server render has none. A placing page
   * that changes them remounts the embed (`{#key}`), so the island never follows them by an effect.
   */
  let { embed, props }: { embed: EmbedPayload | null; props?: Record<string, unknown> } = $props()
</script>

{#if embed}
  <ModuleEmbedIsland {embed} {props} />
{/if}
