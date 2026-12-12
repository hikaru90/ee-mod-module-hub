/**
 * Team questions (Memory's questions.*; `dm-questions` in Messages). Questions are owned by the
 * core's Memory and reached only through its registry tools (`questions.ask`, `questions.list`, …)
 * as the signed-in person — so there is no port and no service here: a module runs the tools
 * (`pageHost().run`) and reads the refusal. The core's tools refuse with a TeamQuestionError
 * ($lib/server/memory/team-questions/service): `teamQuestionErrorCode(err)` recognises it by name
 * and code (another bundle's class is never `instanceof`), like `toolErrorCode`.
 */

export const TEAM_QUESTION_ERROR_CODES = ['invalid', 'not_found', 'forbidden', 'conflict', 'brain_failed'] as const
export type TeamQuestionErrorCode = (typeof TEAM_QUESTION_ERROR_CODES)[number]

/** The error's name the core sets (TeamQuestionError). */
export const TEAM_QUESTION_ERROR_NAME = 'TeamQuestionError'

/** The code of a team-question refusal, or null when `err` is not one. */
export function teamQuestionErrorCode(err: unknown): TeamQuestionErrorCode | null {
  if (!(err instanceof Error) || err.name !== TEAM_QUESTION_ERROR_NAME) return null
  const code = (err as Error & { code?: unknown }).code
  return (TEAM_QUESTION_ERROR_CODES as readonly unknown[]).includes(code) ? (code as TeamQuestionErrorCode) : null
}
