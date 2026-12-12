/**
 * Route-file types of an official module (types only; the core's src/lib/module-kit/types.ts, which
 * replaces SvelteKit's `./$types` for routes outside src/routes). A `+page.server.ts` imports these
 * from here, so it never names the core; `+page.svelte` gets PageProps from the kit (./index.ts).
 */
export type {
  Action,
  Actions,
  LayoutServerLoad,
  ModuleLoadEvent,
  ModuleLocals,
  ModuleRequestEvent,
  ModuleUser,
  PageProps,
  PageServerLoad,
  RequestHandler,
} from './core/src/lib/module-kit/types'
