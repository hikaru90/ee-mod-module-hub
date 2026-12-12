/** `$env/dynamic/public` inside a module island: the core's public env, from the island host. */
import { islandHost } from './island.svelte'

export const env: Record<string, string> = new Proxy({} as Record<string, string>, {
  get: (_t, key) => (typeof key === 'string' ? islandHost().publicEnv[key] : undefined),
  has: (_t, key) => typeof key === 'string' && key in islandHost().publicEnv,
  ownKeys: () => Reflect.ownKeys(islandHost().publicEnv),
  getOwnPropertyDescriptor: (_t, key) =>
    typeof key === 'string' && key in islandHost().publicEnv
      ? { configurable: true, enumerable: true, value: islandHost().publicEnv[key] }
      : undefined,
})
