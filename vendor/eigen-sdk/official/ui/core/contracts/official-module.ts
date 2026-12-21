import { z } from 'zod'

/**
 * The official-module bundle (plan/phase-module-releases.md §9): how one of our own modules is
 * built on its own, then loaded into the running core with no rebuild and no restart.
 *
 * Three sides share this file:
 *  - the module build (`scripts/module-build/`), which writes a bundle;
 *  - the kernel's loader (`src/lib/module-host/`), which reads, migrates, loads and swaps it;
 *  - the page host (core routes + `IslandHost.svelte`), which renders its pages.
 *
 * Imports only `zod`. Everything here is the contract: change it additively.
 */

export const OFFICIAL_MODULE_FORMAT = 'eigen.official-module/1'
/** The bundle's description, at the bundle root. */
export const OFFICIAL_MODULE_JSON = 'module.json'
/** The server entry, at the bundle root: an ES module whose default export is an `OfficialModuleDefinition`. */
export const OFFICIAL_MODULE_SERVER = 'server.mjs'
/** Client files (island entries, chunks, css), served at `/_modules/<id>/<version>/<path>`. */
export const OFFICIAL_MODULE_CLIENT_DIR = 'client'
/** The module's own migrations: `<NNNN>_<name>.sql` + `meta/_journal.json`, the drizzle/ format. */
export const OFFICIAL_MODULE_MIGRATIONS_DIR = 'migrations'
/** URL prefix the core serves client files under. */
export const OFFICIAL_MODULE_ASSET_PREFIX = '/_modules'
export const officialModuleAssetUrl = (id: string, version: string, path: string): string =>
  `${OFFICIAL_MODULE_ASSET_PREFIX}/${id}/${version}/${path}`

/**
 * The host surface: what module code may use from the core. The core sets this global at boot,
 * before any module loads. Keys are import specifiers exactly as module source writes them
 * (`$lib/server/db/context`, `@sveltejs/kit`, `$env/dynamic/private`, …); values are the module
 * namespaces of the core's own copies. The module build rewrites each such import to a read of
 * this global (one copy of every stateful core module: the db pool, the request context, the kernel).
 */
export const HOST_SURFACE_GLOBAL = Symbol.for('eigen.host-surface/1')
export type HostSurface = Record<string, Record<string, unknown>>

const MODULE_ID = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/
const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/
const CARET = /^\^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/
const HEX40 = /^[0-9a-f]{40}$/
const HEX64 = /^[0-9a-f]{64}$/
/** A URL prefix a module owns: `/m/email/people`, `/api/contacts`. Lowercase segments, no params. */
const PREFIX = /^(\/[a-z0-9][a-z0-9-]*)+$/
/** An embed's or a port's own name (after `<module id>.`): `card`, `source-writer`. */
const LOCAL_NAME = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/

export const officialModuleId = z.string().min(2).max(24).regex(MODULE_ID)
export const officialModuleVersion = z.string().regex(SEMVER)

export const officialModuleMount = z
  .object({
    /** Every URL under this prefix belongs to the module. */
    prefix: z.string().regex(PREFIX),
    /** `page`: HTML pages (with their form actions); `api`: endpoints. */
    kind: z.enum(['page', 'api']),
  })
  .strict()

/**
 * plan/phase-support.md §7: a module's public visitor surface declaration — module.json's `public`, and
 * release.json's `public` that the module build copies into it. `static` names files the module keeps in
 * its repo at `client/<name>`; the build copies them into the bundle's `client/`.
 */
export const officialModulePublic = z
  .object({ static: z.array(z.string().regex(/^[a-z0-9][a-z0-9._-]*$/)).max(8) })
  .strict()

export const officialModuleJson = z
  .object({
    format: z.literal(OFFICIAL_MODULE_FORMAT),
    id: officialModuleId,
    version: officialModuleVersion,
    /** The core-api range it was built for (caret only). The loader refuses a core outside it. */
    coreApi: z.string().regex(CARET),
    /**
     * Does the bundle resolve any host-surface specifier (`$lib/*`, `$app/*`, `@sveltejs/kit`, …)? The
     * build records it. `false`: the bundle is on the SDK only, carries no `hostSurface`, and loads on
     * any core inside its `coreApi` range. `true`: it carries `hostSurface`. Absent in bundles built
     * before this field existed; those carry `hostSurface` and are checked exactly as `true`.
     */
    usesHostSurface: z.boolean().optional(),
    /**
     * sha256 of `contracts/host-surface.lock.json` at build time, for a bundle that uses the host
     * surface (above). The loader refuses another surface.
     */
    hostSurface: z.string().regex(HEX64).optional(),
    /** The commit it was built from. */
    commit: z.string().regex(HEX40),
    mounts: z.array(officialModuleMount).max(16),
    /** Client stylesheets (paths under client/), linked on every page of the module. */
    css: z.array(z.string().min(1)).max(16),
    /** Migration tags (file names without `.sql`), in order; the same list as migrations/meta/_journal.json. */
    migrations: z.array(z.string().regex(/^\d{4}_[a-z0-9_]+$/)),
    /**
     * §11: the module's embeds, by their own name (`card` → global name `<id>.card`), the same
     * list as the server entry's `embeds`. Absent in bundles built before embeds existed.
     */
    embeds: z.array(z.string().regex(LOCAL_NAME)).max(32).optional(),
    /**
     * §11: the ports the module provides, by their global name (`<id>.<name>`), the same keys as
     * `ports(ctx)` returns (from release.json's `ports`). Absent in bundles built before ports existed.
     */
    ports: z.array(z.string().min(3)).max(32).optional(),
    /**
     * plan/phase-support.md §7: the module serves a public visitor surface under `/pub/<id>/…`
     * (no sign-in; contracts/sdk/official/public.ts). `static` lists the files served at
     * `/pub/<id>/static/<name>`, exactly the keys of the surface's `static`. Absent = no public surface.
     */
    public: officialModulePublic.optional(),
  })
  .strict()
  .superRefine((json, ctx) => {
    if (json.usesHostSurface === false && json.hostSurface !== undefined)
      ctx.addIssue({
        code: 'custom',
        path: ['hostSurface'],
        message: 'a bundle with usesHostSurface: false reads no host surface and must carry no hostSurface',
      })
    if (json.usesHostSurface !== false && json.hostSurface === undefined)
      ctx.addIssue({
        code: 'custom',
        path: ['hostSurface'],
        message: 'a bundle that uses the host surface (usesHostSurface true or absent) must carry hostSurface',
      })
    for (const port of json.ports ?? []) {
      const [owner, ...rest] = port.split('.')
      if (owner !== json.id || rest.length !== 1 || !LOCAL_NAME.test(rest[0]))
        ctx.addIssue({
          code: 'custom',
          path: ['ports'],
          message: `port "${port}" must be named ${json.id}.<name> (lowercase, dashes)`,
        })
    }
  })
export type OfficialModuleJson = z.infer<typeof officialModuleJson>

/** The host-surface hash a bundle is tied to, or null when it is on the SDK only (usesHostSurface: false). */
export function bundleHostSurface(json: Pick<OfficialModuleJson, 'usesHostSurface' | 'hostSurface'>): string | null {
  if (json.usesHostSurface === false) return null
  if (!json.hostSurface) throw new Error('module.json uses the host surface but carries no hostSurface')
  return json.hostSurface
}

// ─── The server entry (default export of server.mjs) ────────────────────────────────────────

/**
 * What a load or action receives: the core's SvelteKit RequestEvent, with `params` set from the
 * module's route pattern and `parent()` returning the core's layout data merged with the module's
 * own outer layouts. Typed loosely here so this file stays free of SvelteKit; module code types
 * it with `$lib/module-kit/types`.
 */
export type ModuleEvent = Record<string, unknown> & { params: Record<string, string> }
export type ModuleLoad = (event: ModuleEvent) => unknown
export type ModuleAction = (event: ModuleEvent) => unknown
export type ModuleEndpoint = (event: ModuleEvent) => Response | Promise<Response>
export const MODULE_HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const

export type ModuleRoute = {
  /**
   * SvelteKit-style pattern: `/m/email/people`, `/m/email/people/[id]`, `/api/contacts/[...rest]`.
   * It lies under one of the module's mounts. Static segments beat `[param]`, which beats `[...rest]`.
   */
  pattern: string
  /** Outer to inner: the module's own `+layout.server.ts` loads on the way to this route. */
  layoutLoads: (ModuleLoad | null)[]
  page?: {
    load?: ModuleLoad
    actions?: Record<string, ModuleAction>
    /** Server render of the island root (module layouts + page), with the module's own Svelte. */
    render: (props: IslandProps) => { html: string; head: string }
    /** The island's client entry, a path under client/ (see `IslandClientEntry`). */
    client: string
  }
  endpoint?: Partial<Record<(typeof MODULE_HTTP_METHODS)[number], ModuleEndpoint>>
}

/**
 * §11: an embed, one module's island placed inside another page (core or module). Source:
 * `embeds/<name>/+embed.server.ts` (`load`, `actions`) + `+embed.svelte`; global name `<id>.<name>`.
 * A host page loads it with `loadEmbed(event, '<id>.<name>')` (the embed's `load` gets the HOST
 * page's event: its URL and params) and renders `<ModuleEmbed embed={…} />`. Its form actions post
 * to `/_embed/<id>/<name>?/<action>` (`EMBED_ACTION_PREFIX`), dispatched like a page's.
 */
export type ModuleEmbedEntry = {
  /** The embed's own name (module.json `embeds`), without `<id>.`. */
  name: string
  load?: ModuleLoad
  actions?: Record<string, ModuleAction>
  /** Server render of the embed's island root (`+embed.svelte` with `data`, `form`). */
  render: (props: IslandProps) => { html: string; head: string }
  /** The embed's client entry, a path under client/ (an `IslandClientEntry`). */
  client: string
}
/** The core route embed form actions post to: `/_embed/<id>/<name>?/<action>`. */
export const EMBED_ACTION_PREFIX = '/_embed'
export const embedActionPath = (id: string, name: string): string =>
  `${EMBED_ACTION_PREFIX}/${id}/${name}`

/**
 * What `tools(ctx)`, `ports(ctx)` and `start(ctx)` receive: one context per loaded module (the
 * loader and the from-source registration build the same one). Typed loosely here; core-side it is
 * `OfficialModuleContext` (src/lib/module-host/context.ts):
 *  - `registry`, `modules`, `activations`, `approvals`: the kernel's (as core module wiring sees them);
 *  - `eventSink`: the kernel's event sink (the "events" of plan §11);
 *  - `ports.get(name)`: a port another module provides (`<provider-id>.<name>`, its type in
 *    `src/lib/ports/<provider-id>.ts`), resolved AT CALL TIME (never cache it across calls), so a
 *    provider's version swap is picked up; rejects with `port_unavailable` when no loaded module
 *    provides it or its provider is switched off.
 *  - `secrets.sealer(moduleId)`: seals a secret the module was given (an API key) for the module's
 *    own table and opens it again; AES-256-GCM, key from TENANT_MASTER_KEY, bound to module + name.
 *  - `db()`: the module's own Postgres connection (a postgres.js `Sql`), its login role on its own
 *    schema `mod_<id>` (plan/phase-module-tables.md): its migrations' tables, nothing else. Call it
 *    where the query runs; it throws where the module runs from source without a database.
 */
export type OfficialModuleContext = Record<string, unknown> & {
  ports: { get: <T = unknown>(name: string) => Promise<T> }
  db: () => unknown
}

export type OfficialModuleDefinition = {
  /** The kernel `ModuleManifest` (validated by `manifestSchema`). Its id equals module.json's id. */
  manifest: unknown
  /** The module's registry tools (`ToolDescriptor[]`), built with the module context. */
  tools: (ctx: unknown) => unknown[] | Promise<unknown[]>
  routes: ModuleRoute[]
  /**
   * §11: the ports this module provides, `{ '<id>.<name>': impl }`; the keys are exactly module.json's
   * `ports`. Called on every load of the version; a swap replaces the old version's ports in one step.
   */
  ports?: (ctx: unknown) => Record<string, unknown> | Promise<Record<string, unknown>>
  /** §11: the module's embeds (exactly module.json's `embeds`, by name). */
  embeds?: ModuleEmbedEntry[]
  /**
   * plan/phase-support.md §7: the public visitor surface (`PublicSurface` of
   * contracts/sdk/official/public.ts), built once per loaded version with the module context.
   * Present exactly when module.json has `public`.
   */
  publicSurface?: (ctx: unknown) => unknown | Promise<unknown>
  /** Background work (ticks, subscriptions). Called after the tools are registered, with the module context. */
  start?: (ctx: unknown) => void | Promise<void>
  /** Undo `start` before a swap or rollback: clear timers, close subscriptions. */
  stop?: () => void | Promise<void>
  /**
   * Member lifecycle hooks (contracts/sdk/official/lifecycle.ts), called with the module context:
   * `memberRemoved` deletes the member's rows in the module's own schema before the account goes.
   */
  lifecycle?: { memberRemoved?: (ctx: unknown, event: { memberId: string }) => Promise<void> }
  /**
   * Its event subscriptions (contracts/sdk/official/module.ts ModuleEventHandler), by kernel event
   * type: called with the delivered event, the module context and the module's own registry call.
   * Every type must be in the kernel event catalog, or the version is not loaded.
   */
  events?: Record<string, (event: unknown, ctx: unknown, call: unknown) => void | Promise<void>>
}

// ─── The island (a module page in the browser) ──────────────────────────────────────────────

/** Props of an island root, the same values SvelteKit gives a page plus what `page` exposes. */
export type IslandProps = {
  /** Merged data of the module's layouts and the page (inner wins), as SvelteKit merges it. */
  data: Record<string, unknown>
  /** What each module layout component gets as `data`, outer to inner: the merge of the layout loads up to it (as SvelteKit does). */
  layoutData: Record<string, unknown>[]
  /** The action result after a form post, else null. */
  form: unknown
  url: string
  params: Record<string, string>
  status: number
  /**
   * A page island's route pattern (`/m/x/[id]`). One client entry serves all of a module's pages and shows the
   * page for this route, so a layout the pages share stays mounted between them. Absent for an embed.
   */
  route?: string
  /**
   * SERVER ONLY: the core's layout data (`await event.parent()`), passed to `render()` so a module
   * page's `page.data` is what SvelteKit gives a page ({...coreData, ...data}); never sent to the
   * browser (the page host strips it), where `IslandHostApi.coreData()` gives it instead.
   */
  coreData?: Record<string, unknown>
}

/**
 * A client entry (`client/<entry>.js`) exports `hydrate`; it brings its own Svelte runtime.
 * The page host always puts the server HTML of `props` into `target` first, then calls `hydrate`
 * (on the first load and after a client navigation to another page of the module alike).
 */
export type IslandClientEntry = {
  /**
   * `host` (§11, optional): the host API this island talks to. An embed gets its own (its forms post
   * to `/_embed/…`, its invalidation refreshes the host page and then the embed); without it the
   * island uses `window[ISLAND_HOST_GLOBAL]` (a module page, and every bundle built before §11).
   */
  hydrate: (target: HTMLElement, props: IslandProps, host?: IslandHostApi) => IslandInstance
}
export type IslandInstance = { update: (props: IslandProps) => void; destroy: () => void }

/**
 * What the core page host puts on `window` for islands, so module code can navigate and refresh
 * through the core's SvelteKit router (an island has its own Svelte runtime, not the core's).
 */
export const ISLAND_HOST_GLOBAL = '__eigenIslandHost'
export type IslandHostApi = {
  goto: (
    href: string,
    opts?: {
      replaceState?: boolean
      noScroll?: boolean
      keepFocus?: boolean
      invalidateAll?: boolean
    },
  ) => Promise<void>
  invalidateAll: () => Promise<void>
  /**
   * The core's `invalidate(resource)`: reruns only the loads that depend on it (a module load's
   * `depends(dep)` registers on the core page load), then every island re-reads its props.
   */
  invalidate: (resource: string | URL | ((url: URL) => boolean)) => Promise<void>
  /**
   * §13: shallow routing, the core's own `$app/navigation` replaceState/pushState (a history entry
   * with `state`, no navigation, no load). `pageState()` is the core's current `page.state`; an
   * island re-reads it after its own replaceState/pushState and after every `update(props)`
   * (navigation, invalidation, and Back/Forward, which may restore another entry's state).
   */
  replaceState: (url: string, state: Record<string, unknown>) => void
  pushState: (url: string, state: Record<string, unknown>) => void
  pageState: () => Record<string, unknown>
  /**
   * Post a form action the way `use:enhance` does; resolves to the deserialized ActionResult.
   * `body`: the FormData the island's `enhance` captured when the form was submitted, before its
   * `submit` callback ran, as SvelteKit sends it (a submit button the callback disables still sends
   * its name/value; edits to `formData` in the callback go along). Islands built on an older kit
   * call without it; the host then reads the form element at post time.
   */
  submit: (form: HTMLFormElement, submitter: HTMLElement | null, body?: FormData) => Promise<unknown>
  /** `$env/dynamic/public` of the core. */
  publicEnv: Record<string, string>
  /** The core's current `page.data` without `island`: the island's `page.data` = {...coreData(), ...props.data}. */
  coreData: () => Record<string, unknown>
  /**
   * §13: the core router's navigation lifecycle, fanned out to islands. Each returns its removal
   * (the module-kit shim calls it when the registering component is destroyed).
   * `beforeNavigate`: link clicks, goto, Back/Forward and leaving the page (`type: 'leave'`,
   * `beforeunload`); `cancel()` stops it (on leave: the browser asks). `afterNavigate`: after
   * every navigation once the islands hold their new props; registered outside a navigation, the
   * callback also gets the current page once (`type: 'enter'`), as SvelteKit does on mount.
   */
  beforeNavigate: (cb: (nav: IslandBeforeNavigate) => void) => () => void
  afterNavigate: (cb: (nav: IslandNavigation) => void) => () => void
  onNavigate: (
    cb: (nav: IslandNavigation) => void | (() => void) | Promise<void | (() => void)>,
  ) => () => void
  /**
   * §13: a core client service by name (`ISLAND_CLIENT_SERVICES`); throws an Error with
   * `code: 'service_unavailable'` when the core has none registered under it.
   */
  service: (name: string) => IslandClientService
}

/** §13: one navigation as the core router reports it (SvelteKit's `Navigation`, loosely typed). */
export type IslandNavigationTarget = {
  url: URL
  params: Record<string, string> | null
  route: { id: string | null }
}
export type IslandNavigation = {
  from: IslandNavigationTarget | null
  to: IslandNavigationTarget | null
  type: string
  willUnload: boolean
  delta?: number
  complete: Promise<void>
}
export type IslandBeforeNavigate = IslandNavigation & { cancel: () => void }

/**
 * §13: shared live browser state the core owns, as a plain object: `get()` is the current value
 * (the core's own keeper, its methods included, or null where the core has none), `subscribe(fn)`
 * calls `fn` after every change and returns its removal.
 */
export type IslandClientService<T = unknown> = {
  get: () => T
  subscribe: (fn: () => void) => () => void
}

/**
 * §13: the client services and the module-source specifiers bridged to them in island builds
 * (`specifier → service name`). Module code keeps calling `getLiveCalls()` etc.; the island build
 * resolves these imports to module-kit bridges over `IslandHostApi.service(name)`. Part of the
 * host-surface lock (`clientBridges`), so changing it changes the surface version.
 */
export const ISLAND_CLIENT_SERVICES = {
  '$lib/calls/live-calls.svelte': 'calls.live',
  // Which call this browser is in (src/lib/calls/call-presence.svelte.ts): the call button's check.
  '$lib/calls/call-presence.svelte': 'calls.presence',
  '$lib/messages/self-presence.svelte': 'presence.self',
  '$lib/presence/company-presence.svelte': 'presence.company',
  '$lib/presence/focus.svelte': 'presence.focus',
  // The tab's stale-build state (src/lib/app-update/state.svelte.ts): an island's lazy-load failure
  // after a release is the core's, so the core's reload banner sees it.
  '$lib/app-update/state.svelte': 'app.update',
} as const
export type IslandClientServiceName =
  (typeof ISLAND_CLIENT_SERVICES)[keyof typeof ISLAND_CLIENT_SERVICES]

/**
 * §13: what a module page may set on the core shell, from its load's `shell` key (a fixed list;
 * any other key fails the page). The page host lifts it into the core page data, where the
 * nucleus layout reads it (`callTab`: the call's own tab, shown without the shell).
 */
export const moduleShellFlags = z.object({ callTab: z.boolean().optional() }).strict()
export type ModuleShellFlags = z.infer<typeof moduleShellFlags>

export const OFFICIAL_MODULE_LIMITS = { mounts: 16, css: 16 } as const
export const isHex64 = (s: string): boolean => HEX64.test(s)
