// Published by the AI co-workers module (plan/phase-module-repos.md R5). Imports nothing; the SDK
// carries a byte copy in contracts/sdk/official/published/coworkers/ (published.spec), and the core's
// $lib/coworkers/errors re-exports it.

/**
 * A co-workers service refusal (plan/phase-ai-coworkers.md): its rules (who may change what, no
 * reporting cycles, pool models only). The module's bundle and the core each carry a copy of this
 * class, so across the boundary it is recognised by its name and code ({@link isCoworkerError}),
 * never by `instanceof`.
 */
export class CoworkerError extends Error {
  constructor(
    readonly code:
      | 'forbidden'
      | 'not_found'
      | 'invalid_input'
      | 'invalid_model'
      | 'org_cycle'
      | 'removed'
      | 'no_owner'
      | 'not_member',
    message: string,
  ) {
    super(message)
    this.name = 'CoworkerError'
  }
}

export type CoworkerErrorCode = CoworkerError['code']

/** A co-workers refusal from either copy of the class (the module's bundle or the core's). */
export function isCoworkerError(err: unknown): err is CoworkerError {
  return err instanceof Error && err.name === 'CoworkerError' && typeof (err as { code?: unknown }).code === 'string'
}
