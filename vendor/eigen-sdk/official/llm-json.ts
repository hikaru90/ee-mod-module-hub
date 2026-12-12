import type { JsonChatInput } from './llm'

/**
 * Structured model answers for official modules (plan/module-repos-inventory.md §2 "llm gateway":
 * JSON parse helpers are pure (b), the call stays the injected gateway). A module asks for JSON mode,
 * reads the answer's text, parses it, then validates it against its own schema (AGENTS.md: post-model
 * code only parses and validates).
 *
 * The gateway's errors are the core's classes, which a module bundle does not share: they are
 * recognised by their name (and cause chain), like `oauthErrorCode` and `toolErrorCode`.
 */

/** A chat call in JSON mode (the gateway asks the provider for a JSON object). The same type as llm.ts `JsonChatInput` (two waves named it; both names stay). The gateway-error
 * predicates (isLlmNotConfigured, llmHttpStatus) live in llm.ts. */
export type ChatJsonInput = JsonChatInput

/** The text of an OpenAI-shaped chat answer (`choices[0].message.content`); throws on any other shape. */
export function extractChatContent(response: unknown): string {
  if (!response || typeof response !== 'object') throw new Error('LLM response is not an object')
  const choices = (response as { choices?: unknown }).choices
  if (!Array.isArray(choices) || choices.length === 0) throw new Error('LLM response has no choices')
  const message = (choices[0] as { message?: unknown }).message
  if (!message || typeof message !== 'object') throw new Error('LLM response has no message')
  const content = (message as { content?: unknown }).content
  if (typeof content !== 'string') throw new Error('LLM message content must be a string')
  return content
}

/** Strips optional markdown fences around a JSON answer. */
export function stripMarkdownJsonFences(content: string): string {
  return content
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim()
}

/** Parses a model's JSON answer (fences allowed); throws on anything that is not JSON. */
export function parseLlmJsonPayload(content: string): unknown {
  return JSON.parse(stripMarkdownJsonFences(content))
}




/** A gateway refusal the way the host throws one (for a module's tests and fakes). */
export function llmNotConfiguredError(message: string): Error {
  const err = new Error(message)
  err.name = 'LlmNotConfiguredError'
  return err
}

/** A provider HTTP failure the way the host throws one (for a module's tests and fakes). */
export function llmHttpError(status: number, detail: string): Error & { status: number } {
  const err = new Error(`LLM HTTP ${status}: ${detail}`) as Error & { status: number }
  err.name = 'LlmHttpError'
  err.status = status
  return err
}
