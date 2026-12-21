<script lang="ts">
  import { Heading } from '../ui/typography'
  /* eslint-disable svelte/no-navigation-without-resolve -- hrefs arrive in the view model, already resolved by the module (or mailto:/tel:/external) */
  import UserAvatar from '../user-avatar.svelte'
  import { m } from '../../paraglide/messages.js'
  import type { RelatedGroup } from './types'

  /** Records related to this one, by relation (People at a company, its Deals): the record page's Related tab. */
  let { groups, empty }: { groups: RelatedGroup[]; empty?: string } = $props()
  const any = $derived(groups.some((g) => g.records.length > 0))
</script>

{#if any}
  <div class="flex flex-col gap-5" data-testid="related-records">
    {#each groups as group (group.id)}
      {#if group.records.length}
        <section class="flex flex-col gap-1.5" aria-label={group.title}>
          <Heading level={3} as="h4" class="text-muted-foreground">
            {group.title} <span class="tabular-nums">{group.records.length}</span>
          </Heading>
          <ul class="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
            {#each group.records as r (r.id)}
              <li class="flex items-center gap-2.5 px-3.5 py-2 text-sm" data-testid="related-record">
                <UserAvatar name={r.title} image={r.image ?? null} size="sm" testid="related-record-avatar" />
                {#if r.href}
                  <a class="min-w-0 truncate font-medium hover:underline" href={r.href}>{r.title}</a>
                {:else}
                  <span class="min-w-0 truncate font-medium">{r.title}</span>
                {/if}
                {#if r.subtitle}<span class="min-w-0 truncate text-muted-foreground">{r.subtitle}</span>{/if}
              </li>
            {/each}
          </ul>
        </section>
      {/if}
    {/each}
  </div>
{:else}
  <p class="text-sm text-muted-foreground" data-testid="related-records-empty">{empty ?? m.records_related_empty()}</p>
{/if}
