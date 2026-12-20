/**
 * How the records UI writes values and names its operators: numbers, money and dates in the page's
 * language, the tones of options and stages, and the words for filter operators and activity kinds.
 */
import { m } from '../../paraglide/messages.js'
import { getLocale } from '../../paraglide/runtime'
import type { FilterOperator, RecordAttribute, RecordColor, RecordValue, Ref, SelectOption, Stage, TimelineKind } from './types'

/**
 * The dot of each tone: muted, readable on white and on the dark card. Options and stages are drawn
 * as a neutral chip with this dot; the colour never fills a surface.
 */
export const TONE: Record<RecordColor, string> = {
  grey: '#8b8b86',
  blue: '#4f6fd0',
  teal: '#2f8f8a',
  green: '#3d9a5b',
  yellow: '#c9a227',
  orange: '#d8782d',
  red: '#c8483d',
  purple: '#7b5cc4',
  pink: '#c35c90',
}

const locale = () => getLocale()

export function formatNumber(value: number, decimals?: number): string {
  return new Intl.NumberFormat(locale(), decimals === undefined ? {} : { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value)
}

export function formatCurrency(value: number, currency: string, compact = false): string {
  return new Intl.NumberFormat(locale(), {
    style: 'currency',
    currency,
    ...(compact ? { notation: 'compact', maximumFractionDigits: 1 } : { maximumFractionDigits: Number.isInteger(value) ? 0 : 2 }),
  }).format(value)
}

/** A date value (YYYY-MM-DD or a date-time) as the page's language writes it. */
export function formatDate(value: string, withTime = false): string {
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value)
  // A plain date is a calendar day, not an instant: read it at noon UTC so no zone shifts the day.
  const at = new Date(dateOnly ? `${value}T12:00:00Z` : value)
  if (Number.isNaN(at.getTime())) throw new Error(`records: ${JSON.stringify(value)} is not an ISO date`)
  return new Intl.DateTimeFormat(locale(), {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(withTime && !dateOnly ? { hour: '2-digit', minute: '2-digit' } : {}),
    ...(dateOnly ? { timeZone: 'UTC' } : {}),
  }).format(at)
}

/** A time of day of an ISO date-time. */
export function formatTime(value: string): string {
  return new Intl.DateTimeFormat(locale(), { hour: '2-digit', minute: '2-digit' }).format(new Date(value))
}

export function optionOf(attribute: RecordAttribute, id: string): SelectOption | Stage | null {
  if (attribute.type === 'select') return attribute.config.options.find((o) => o.id === id) ?? null
  if (attribute.type === 'status') return attribute.config.stages.find((s) => s.id === id) ?? null
  return null
}

/** A value as plain words (titles, aria labels, the suggestion line); '' for no value. */
export function valueText(attribute: RecordAttribute, value: RecordValue | undefined): string {
  if (value === undefined || value === null) return ''
  switch (attribute.type) {
    case 'number':
      return typeof value === 'number' ? formatNumber(value, attribute.config.decimals) : ''
    case 'currency':
      return typeof value === 'number' ? formatCurrency(value, attribute.config.currency) : ''
    case 'date':
      return typeof value === 'string' && value ? formatDate(value, attribute.config.withTime) : ''
    case 'checkbox':
      return value === true ? m.records_checked() : m.records_unchecked()
    case 'select':
      return (value as string[]).map((id) => optionOf(attribute, id)?.title ?? id).join(', ')
    case 'status':
      return optionOf(attribute, value as string)?.title ?? String(value)
    case 'member':
    case 'record':
      return (value as Ref[]).map((r) => r.title).join(', ')
    default:
      return String(value)
  }
}

export function operatorLabel(op: FilterOperator): string {
  switch (op) {
    case 'contains':
      return m.records_op_contains()
    case 'not_contains':
      return m.records_op_not_contains()
    case 'is':
      return m.records_op_is()
    case 'is_not':
      return m.records_op_is_not()
    case 'starts_with':
      return m.records_op_starts_with()
    case 'eq':
      return m.records_op_eq()
    case 'neq':
      return m.records_op_neq()
    case 'gt':
      return m.records_op_gt()
    case 'gte':
      return m.records_op_gte()
    case 'lt':
      return m.records_op_lt()
    case 'lte':
      return m.records_op_lte()
    case 'on':
      return m.records_op_on()
    case 'before':
      return m.records_op_before()
    case 'after':
      return m.records_op_after()
    case 'is_true':
      return m.records_op_is_true()
    case 'is_false':
      return m.records_op_is_false()
    case 'is_any_of':
      return m.records_op_is_any_of()
    case 'is_none_of':
      return m.records_op_is_none_of()
    case 'is_empty':
      return m.records_op_is_empty()
    case 'is_not_empty':
      return m.records_op_is_not_empty()
  }
}

export function timelineKindLabel(kind: TimelineKind): string {
  switch (kind) {
    case 'mail':
      return m.records_kind_mail()
    case 'meeting':
      return m.records_kind_meeting()
    case 'call':
      return m.records_kind_call()
    case 'note':
      return m.records_kind_note()
    case 'task':
      return m.records_kind_task()
    case 'stage':
      return m.records_kind_stage()
  }
}

/** The calendar day (YYYY-MM-DD, local) of an ISO date-time, for grouping activity by day. */
export function localDay(iso: string): string {
  const d = new Date(iso)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** "Today", "Yesterday" or the date of a local day, seen from `today` (YYYY-MM-DD). */
export function dayLabel(day: string, today: string): string {
  if (day === today) return m.records_today()
  const y = new Date(`${today}T12:00:00Z`)
  y.setUTCDate(y.getUTCDate() - 1)
  if (day === y.toISOString().slice(0, 10)) return m.records_yesterday()
  return formatDate(day)
}

/** URL without scheme and trailing slash, as the table shows a link. */
export function shortUrl(url: string): string {
  return url.replace(/^[a-z]+:\/\//i, '').replace(/^www\./i, '').replace(/\/$/, '')
}

/** Absolute link for a url value typed without a scheme. */
export function hrefOf(url: string): string {
  return /^[a-z][a-z0-9+.-]*:/i.test(url) ? url : `https://${url}`
}
