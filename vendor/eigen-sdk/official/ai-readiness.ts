import type { OfficialModuleContext } from './module'

/**
 * Whether the company's AI slots resolve right now, without a model call (plan/phase-support-channels.md):
 * a module asks before it switches on something that needs them (e.g. the Support module refuses to
 * go live when a bring-your-own-key endpoint lists no decision model). Each slot resolves as a real
 * call would (Settings → AI: eigenInference or the company's own endpoint, the pool's pick); a slot
 * that would fail is a problem with the core's own sentence. Nothing is sent to a model.
 *
 * The host injects `ctx.aiReadiness`; `aiReadinessOf(ctx)` fails loud without one. A spec uses
 * `memoryAiReadiness()` from test-kernel.
 */

/** chat = the LLM that writes; stt/tts = speech; decision = the decision model; embedding = vectors. */
export type AiSlot = 'chat' | 'stt' | 'tts' | 'decision' | 'embedding'

export const AI_SLOTS: readonly AiSlot[] = ['chat', 'stt', 'tts', 'decision', 'embedding']

export type AiReadinessProblem = { slot: AiSlot; message: string }

export type AiReadiness = { ready: boolean; problems: AiReadinessProblem[] }

export type ModuleAiReadiness = {
  /** Resolves each slot for the company (in the given order); `ready` exactly when there is no problem. An empty or unknown slot list throws. */
  check(slots: AiSlot[]): Promise<AiReadiness>
}

/** What the host adds to a module's context for this service. */
export type WithAiReadiness = { aiReadiness: ModuleAiReadiness }

/** The AI readiness of this module's context; throws when the host injected none. */
export function aiReadinessOf(ctx: OfficialModuleContext): ModuleAiReadiness {
  const readiness = (ctx as OfficialModuleContext & Partial<WithAiReadiness>).aiReadiness
  if (!readiness)
    throw new Error(`module ${ctx.moduleId}: its context has no AI readiness service (the core's module host injects ctx.aiReadiness from coreApi 1.11.0 on)`)
  return {
    check: async (slots) => {
      if (slots.length === 0) throw new RangeError('aiReadiness.check: name at least one slot')
      for (const s of slots) if (!AI_SLOTS.includes(s)) throw new RangeError(`aiReadiness.check: unknown slot ${String(s)}`)
      return readiness.check(slots)
    },
  }
}
