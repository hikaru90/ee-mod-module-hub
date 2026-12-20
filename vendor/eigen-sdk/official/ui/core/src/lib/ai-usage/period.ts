import type { AiBilling } from './billing'
import { formatAiEur } from './billing'
import { formatAiUsd } from './format'
import { m } from '../paraglide/messages.js'

/** Usage periods and the shown amount, kit-safe (no overview catalog); view.ts re-exports them. */

/** The amounts shownAmount reads (overview.ts AiAmounts has these and more). */
export type AiAmounts = { costUsd: number; invoicedEur?: number }

export const AI_USAGE_PERIODS = [
  { id: '7', label: 'Last 7 days', days: 7 },
  { id: '30', label: 'Last 30 days', days: 30 },
  { id: '90', label: 'Last 90 days', days: 90 },
  { id: 'all', label: 'All time', days: null },
] as const
export type AiUsagePeriod = (typeof AI_USAGE_PERIODS)[number]['id']

/** The pill's text: the period it spans (Contribute f3d03bd0), and on the hosted plan that it is the invoiced window (Contribute cfc2df03). */
export function periodLabel(period: AiUsagePeriod, billing: AiBilling | null): string {
  const label = PERIOD_LABELS[period]()
  return billing === null ? label : m.ai_usage_period_invoiced({ period: label })
}

/** The periods' names in the reader's language (AI_USAGE_PERIODS keeps the English). */
const PERIOD_LABELS: Readonly<Record<AiUsagePeriod, () => string>> = {
  '7': () => m.ai_usage_period_7(),
  '30': () => m.ai_usage_period_30(),
  '90': () => m.ai_usage_period_90(),
  all: () => m.ai_usage_period_all(),
}

/**
 * The amount the page shows: on the hosted plan with eigenInference (billing set) the € the
 * company is invoiced, otherwise the USD the gateway logged.
 */
export function shownAmount(amounts: AiAmounts, billing: AiBilling | null): number {
  if (billing === null) return amounts.costUsd
  if (amounts.invoicedEur === undefined) throw new Error('The AI usage overview names a billing but an amount has no invoiced EUR.')
  return amounts.invoicedEur
}

export function formatShown(amount: number, billing: AiBilling | null): string {
  return billing === null ? formatAiUsd(amount) : formatAiEur(amount)
}
