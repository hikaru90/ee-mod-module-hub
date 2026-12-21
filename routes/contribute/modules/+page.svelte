<script lang="ts">
  import SearchIcon from '@lucide/svelte/icons/search'
  import type { actions, load } from './+page.server'
  import { messageFns } from 'eigen-sdk/official'
  import { docTitle, enhance, PageFrame, PageHeader, uiLocale, type PageProps } from 'eigen-sdk/official/ui'
  import { moduleHubMessages } from '../../../messages'

  /**
   * Contribute → Modules (plan/phase-upgrades-u2.md §7): the module hub's
   * view for the owner — every module installs published, its versions, the
   * installs running it, its code and its summary. Everything here comes from
   * the module_hub.* tools (+page.server.ts); summarising again is the one
   * action (module_hub.summarize).
   */
  let { data, form }: PageProps<typeof load, typeof actions> = $props()

  // The module's own strings (messages.ts), in the page's UI language.
  const m = messageFns(moduleHubMessages, uiLocale)

  const short = (sha: string) => sha.slice(0, 12)
  const day = (iso: string) => iso.slice(0, 10)
  const moduleHref = (installId: string, moduleId: string) =>
    `?install=${encodeURIComponent(installId)}&module=${encodeURIComponent(moduleId)}`
  const versionHref = (sha: string) =>
    data.detail ? `${moduleHref(data.detail.module.installId, data.detail.module.moduleId)}&sha=${sha}` : `?sha=${sha}`
  const fileHref = (sha: string, path: string) => `${versionHref(sha)}&path=${encodeURIComponent(path)}`
  const kb = (n: number) => (n < 1024 ? `${n} B` : `${(n / 1024).toFixed(1)} KB`)
</script>

<svelte:head>
  <title>{docTitle(m.modules_hub_title())}</title>
</svelte:head>

<!-- eslint-disable svelte/no-navigation-without-resolve -- every link here is query-only (?q=, ?install=&module=, &sha=, &path=) on this same page -->

<PageFrame testid="contribute-modules">
  <PageHeader title={m.modules_hub_title()} part="contribute">
    {#snippet info()}
      <p>{m.modules_hub_info()}</p>
    {/snippet}
  </PageHeader>

  <div class="mt-6 grid gap-6 @3xl:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
    <section aria-label={m.modules_hub_published_label()} class="min-w-0">
      <form method="GET" class="mb-3">
        <!-- The kit's search field look (owner 2026-12-21): card fill on the buttons' rim and corners. -->
        <div class="relative">
          <SearchIcon
            class="pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2 text-muted-foreground"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <input
            type="search"
            name="q"
            value={data.query}
            placeholder={m.modules_hub_find_placeholder()}
            aria-label={m.modules_hub_find_placeholder()}
            class="surface-rim h-8 w-full min-w-0 rounded-md bg-card pr-3 pl-9 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
      </form>
      {#if data.list.modules.length === 0}
        <p class="text-sm text-foreground/60">{m.modules_hub_none_published()}</p>
      {:else}
        <ul class="divide-y divide-border rounded-md border border-border" data-testid="hub-modules">
          {#each data.list.modules as mod (mod.installId + mod.moduleId)}
            <li>
              <a href={moduleHref(mod.installId, mod.moduleId)} class="block px-3 py-2 hover:bg-foreground/5">
                <span class="font-medium">{mod.name}</span>
                <span class="text-xs text-foreground/60">{mod.moduleId}@{mod.latestVersion}</span>
                <span class="block truncate text-xs text-foreground/60">{mod.description}</span>
                <span class="text-xs text-foreground/60 tabular-nums">
                  {mod.versions === 1
                    ? m.modules_hub_list_meta_one({ install: mod.installId.slice(0, 8), day: day(mod.lastPublishedAt) })
                    : m.modules_hub_list_meta_other({ install: mod.installId.slice(0, 8), count: mod.versions, day: day(mod.lastPublishedAt) })}
                </span>
              </a>
            </li>
          {/each}
        </ul>
        {#if data.list.cursor}
          <a class="mt-2 inline-block text-sm underline" href={`?q=${encodeURIComponent(data.query)}&cursor=${data.list.cursor}`}>{m.modules_hub_more()}</a>
        {/if}
      {/if}
    </section>

    <section aria-label={m.modules_hub_module_label()} class="min-w-0 space-y-6">
      {#if data.detail}
        <div>
          <h2 class="text-lg font-semibold">{data.detail.module.name}</h2>
          <p class="text-sm text-foreground/70">{data.detail.module.description}</p>
        </div>

        <div>
          <h3 class="mb-2 text-sm font-semibold">{m.modules_hub_versions()}</h3>
          <ul class="space-y-1 text-sm" data-testid="hub-versions">
            {#each data.detail.versions as v (v.bundleSha256)}
              <li>
                <a href={versionHref(v.bundleSha256)} class="underline-offset-2 hover:underline" aria-current={data.version?.bundleSha256 === v.bundleSha256}>
                  {v.version} · {data.detail.module.moduleId}@{v.commit.slice(0, 12)}
                </a>
                <span class="text-xs text-foreground/60">{day(v.publishedAt)}</span>
              </li>
            {/each}
          </ul>
        </div>

        <div>
          <h3 class="mb-2 text-sm font-semibold">{m.modules_hub_runs()}</h3>
          {#if data.detail.runs.length === 0}
            <p class="text-sm text-foreground/60">{m.modules_hub_no_runs()}</p>
          {:else}
            <ul class="space-y-1 text-sm tabular-nums" data-testid="hub-runs">
              {#each data.detail.runs as r (r.installId)}
                <li>{m.modules_hub_run_row({ install: r.installId.slice(0, 8), version: r.version, sha: short(r.bundleSha256), state: r.state, day: day(r.reportedAt) })}</li>
              {/each}
            </ul>
          {/if}
        </div>
      {/if}

      {#if data.version}
        <div>
          <h3 class="mb-2 text-sm font-semibold">{m.modules_hub_summary_of({ version: data.version.version })}</h3>
          {#if data.version.summary}
            <dl class="space-y-2 text-sm" data-testid="hub-summary">
              <dt class="font-medium">{m.modules_hub_what_it_does()}</dt>
              <dd class="text-foreground/80">{data.version.summary.does}</dd>
              <dt class="font-medium">{m.modules_hub_what_it_touches()}</dt>
              <dd class="text-foreground/80">{data.version.summary.touches}</dd>
              <dt class="font-medium">{m.modules_hub_what_it_sends_out()}</dt>
              <dd class="text-foreground/80">{data.version.summary.sendsOut}</dd>
            </dl>
          {:else}
            <p class="text-sm text-foreground/60">{m.modules_hub_not_summarised()}</p>
          {/if}
          {#if data.canSummarize}
            <form method="POST" action="?/summarize" use:enhance class="mt-2">
              <input type="hidden" name="bundle_sha256" value={data.version.bundleSha256} />
              <button class="rounded-md border border-border px-3 py-1 text-sm hover:bg-foreground/5">{m.modules_hub_summarise_again()}</button>
            </form>
          {/if}
          {#if form && 'error' in form}
            <p class="mt-2 text-sm text-destructive" role="alert">{form.error}</p>
          {/if}
        </div>

        <div>
          <h3 class="mb-2 text-sm font-semibold">{m.modules_hub_reach()}</h3>
          <p class="text-sm">
            {m.modules_hub_uses({ uses: [...((data.version.uses.tools as string[]) ?? []), ...((data.version.uses.events as string[]) ?? [])].join(', ') || m.modules_hub_uses_nothing() })}
          </p>
          {#if data.version.deprecatedUses.length}
            <p class="text-sm text-foreground/70">{m.modules_hub_deprecated_uses({ uses: data.version.deprecatedUses.join(', ') })}</p>
          {/if}
          <p class="text-xs text-foreground/60 tabular-nums">
            {m.modules_hub_bundle_meta({ sha: short(data.version.bundleSha256), size: kb(data.version.bytes), files: data.version.files, coreApi: data.version.coreApi, keyId: data.version.receipt.keyId })}
          </p>
        </div>

        <div>
          <h3 class="mb-2 text-sm font-semibold">{m.modules_hub_code()}</h3>
          <ul class="grid gap-x-4 text-sm sm:grid-cols-2" data-testid="hub-files">
            {#each data.files as f (f.path)}
              <li class="truncate">
                <a href={fileHref(data.version.bundleSha256, f.path)} class="font-mono text-xs hover:underline">{f.path}</a>
                <span class="text-xs text-foreground/60">{kb(f.size)}</span>
              </li>
            {/each}
          </ul>
          {#if data.file}
            <div class="mt-3">
              <p class="mb-1 font-mono text-xs">{data.file.path}</p>
              {#if data.file.binary}
                <p class="text-sm text-foreground/60">{m.modules_hub_binary_file({ size: kb(data.file.size) })}</p>
              {:else}
                <pre class="max-h-[32rem] overflow-auto rounded-md border border-border bg-foreground/5 p-3 text-xs" data-testid="hub-file">{data.file.content}</pre>
                {#if data.file.truncated}
                  <p class="text-xs text-foreground/60">{m.modules_hub_file_cut({ size: kb(data.file.size) })}</p>
                {/if}
              {/if}
            </div>
          {/if}
        </div>
      {:else if !data.detail}
        <p class="text-sm text-foreground/60">{m.modules_hub_pick()}</p>
      {/if}
    </section>
  </div>
</PageFrame>
