// `$app/paths` as a module repo has it: the island shim (eigen-sdk/official/ui/core/src/lib/module-kit/shims/paths.ts, vendored),
// whose resolve(id, params?) takes params only for a route with [params].
// The tsconfig `paths` for `$app/*` cannot type it: the vendored kit imports @sveltejs/kit, whose
// ambient `declare module '$app/paths'` wins over `paths`, and its resolve() types against the route
// table `svelte-kit sync` generates in the core. A module repo has no routes, so that falls back to
// RouteId = string and demands params for every route (`resolve('/')` → "Expected 2 arguments").
// This adds the shim's own signature as an overload of the same ambient module.
declare module '$app/paths' {
  type IslandResolve = typeof import('eigen-sdk/official/ui/core/src/lib/module-kit/shims/paths').resolve
  export function resolve(...args: Parameters<IslandResolve>): ReturnType<IslandResolve>
}
