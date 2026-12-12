/**
 * Types for official-module route files (plan/phase-module-releases.md §9). A module's routes live
 * outside src/routes, so SvelteKit generates no `./$types` for them; these loose versions replace it.
 * Type-only: the module build bundles `$lib/module-kit/**` and these imports vanish.
 */
import type { ActionFailure, RequestEvent, ServerLoadEvent } from '@sveltejs/kit'

type Params = Record<string, string>

/**
 * The signed-in person as a module sees it: the SDK's own contract, so a module repo (no core
 * src/app.d.ts) types `locals.user` the same as the core. The core's App.Locals user must stay
 * assignable to it (checked by _SdkConformanceLocals in src/lib/module-host/official-sdk.ts).
 */
export type ModuleUser = {
  id: string
  email: string
  name: string
  emailVerified: boolean
  image?: string | null
  createdAt: Date
  updatedAt: Date
  onboardingCompleted?: boolean | null
  role?: string | null
  firstName?: string | null
  lastName?: string | null
  avatarSha256?: string | null
}
/** What a module may read from `event.locals` (the core's App.Locals carries more). */
export type ModuleLocals = {
  user?: ModuleUser
}

/** The event a module load, action or endpoint gets (`parent()` returns the merged outer layout data). */
export type ModuleRequestEvent<P extends Params = Params> = Omit<
  RequestEvent,
  'params' | 'parent' | 'locals'
> & {
  locals: ModuleLocals
  params: P
  parent: () => Promise<Record<string, unknown>>
}

/**
 * A module load's event: also the core load's `depends`, so `invalidate(dep)` in the browser
 * reruns this page's load (the core page load it runs in) and no other.
 */
export type ModuleLoadEvent<P extends Params = Params> = ModuleRequestEvent<P> &
  Pick<ServerLoadEvent, 'depends'>

export type PageServerLoad<P extends Params = Params> = (
  event: ModuleLoadEvent<P>,
) => Record<string, unknown> | void | Promise<Record<string, unknown> | void>
export type LayoutServerLoad<P extends Params = Params> = PageServerLoad<P>
export type Action<P extends Params = Params> = (event: ModuleRequestEvent<P>) => unknown
export type Actions<P extends Params = Params> = Record<string, Action<P>>
export type RequestHandler<P extends Params = Params> = (
  event: ModuleRequestEvent<P>,
) => Response | Promise<Response>

/**
 * A module page's props, derived from its own `+page.server.ts` (what `./$types` PageProps is in
 * the core): `PageProps<typeof load, typeof actions>`, with `load` and `actions` declared
 * `satisfies PageServerLoad` / `satisfies Actions` so their real types survive. `data` is the
 * load's result, `form` the result of whichever action ran (a `fail()` unwrapped), else null.
 */
type AnyFn = (...args: never[]) => unknown
type Unfail<T> = T extends ActionFailure<infer X> ? X : T
type DataOf<L> = L extends AnyFn ? Exclude<Awaited<ReturnType<L>>, void> : Record<string, never>
type FormOf<A> =
  A extends Record<string, AnyFn>
    ? { [K in keyof A]: Unfail<Exclude<Awaited<ReturnType<A[K]>>, void>> }[keyof A]
    : never
export type PageProps<L = undefined, A = undefined> = {
  data: DataOf<L>
  form: FormOf<A> | null
  params: Params
}
