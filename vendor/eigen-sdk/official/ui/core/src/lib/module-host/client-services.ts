import type {
  IslandClientService,
  IslandClientServiceName,
} from '../../../contracts/official-module'

/**
 * The core's client services (plan/phase-module-releases.md §13): shared live browser state the
 * core owns (live calls, my presence, everyone's presence, the presence focus), registered by the
 * nucleus layout from its own keepers, so islands (their own Svelte runtime, outside the core's
 * component tree and its contexts) reach them through `IslandHostApi.service(name)`.
 */
const services = new Map<string, IslandClientService>()

export class ServiceUnavailableError extends Error {
  readonly code = 'service_unavailable'
  constructor(name: string) {
    super(`service_unavailable: the core has no client service "${name}" on this page`)
  }
}

/** Register a service; returns its removal (which removes only this registration). */
export function registerClientService(
  name: IslandClientServiceName,
  service: IslandClientService,
): () => void {
  if (services.has(name)) throw new Error(`client service "${name}" is already registered`)
  services.set(name, service)
  return () => {
    if (services.get(name) === service) services.delete(name)
  }
}

/** The service by name; throws `service_unavailable` when none is registered. */
export function clientService(name: string): IslandClientService {
  const service = services.get(name)
  if (!service) throw new ServiceUnavailableError(name)
  return service
}
