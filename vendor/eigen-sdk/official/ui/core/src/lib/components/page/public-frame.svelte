<script lang="ts">
  import { Heading, Text } from '../ui/typography'
  import { Badge } from '../ui/badge'
  /* eslint-disable svelte/no-navigation-without-resolve -- home is resolve('/') or the external website origin */
  import type { Snippet } from 'svelte'
  import { resolve } from '$app/paths'
  import { m } from '../../paraglide/messages.js'
  import PublicSurface from './public-surface.svelte'
  import Wordmark from './wordmark.svelte'

  /**
   * The signed-out page frame (login, signup, claim, invite): the shell's
   * tokens and type, the wordmark, an h1 and an optional one-line subtitle.
   */
  let {
    title,
    subtitle,
    back = false,
    children,
  }: { title: string; subtitle?: string | null; back?: boolean; children: Snippet } = $props()

  const websiteOrigin = (import.meta.env.PUBLIC_WEBSITE_ORIGIN ?? '').replace(/\/$/, '')
  const home = websiteOrigin || resolve('/')
</script>

<PublicSurface>
  <div class="mx-auto w-full max-w-md px-4 pt-10 pb-16 sm:px-5">
    {#if back}
      <p class="mb-6">
        <Badge
          variant="outline"
          href={home}
          rel={websiteOrigin ? 'external' : undefined}
          class="text-muted-foreground hover:text-foreground"
          data-testid="back-home">{m.nav_page_back_home()}</Badge
        >
      </p>
    {/if}
    <header class="flex flex-col items-center text-center">
      <Wordmark href={home} />
      <Heading level={1} class="mt-8 justify-center">{title}</Heading>
      {#if subtitle}<Text as="p" tone="muted" class="mt-2">{subtitle}</Text>{/if}
    </header>
    <div class="mt-8">
      {@render children()}
    </div>
  </div>
</PublicSurface>
