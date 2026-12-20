/**
 * The records UI's view model (plan/phase-crm.md C2): what the core's generic table, board and record
 * page draw. Presentational and module-neutral: a module (the CRM first, later Contacts or Drive tables)
 * maps its own tools onto these shapes and gets callbacks back. Nothing here knows a module's tools.
 *
 * Everything is plain JSON (no Dates, no functions), so a view (filters, sorts, columns) can be saved
 * as it is and sent to a records query unchanged.
 */

/** The kinds of value an attribute holds; each has its own display, editor and filter operators. */
export const ATTRIBUTE_TYPES = [
  'text',
  'number',
  'currency',
  'date',
  'checkbox',
  'select',
  'status',
  'member',
  'record',
  'email',
  'phone',
  'url',
  'ai',
] as const
export type AttributeType = (typeof ATTRIBUTE_TYPES)[number]

/** The restrained tones an option or stage may carry: a small dot, never a filled tile. */
export const RECORD_COLORS = ['grey', 'blue', 'teal', 'green', 'yellow', 'orange', 'red', 'purple', 'pink'] as const
export type RecordColor = (typeof RECORD_COLORS)[number]

/** One choice of a select attribute. */
export type SelectOption = { id: string; title: string; color: RecordColor }

/** One stage of a status attribute (a pipeline column on the board). */
export type Stage = { id: string; title: string; color: RecordColor }

/** A member of the company or another record, as a value points at it. */
export type Ref = { id: string; title: string; image?: string | null }
export type MemberRef = Ref
export type RecordRef = Ref

/** Per-type configuration; `multiple` lets select / member / record hold more than one. */
export type AttributeConfigs = {
  text: { multiline?: boolean }
  number: { decimals?: number }
  /** ISO 4217 code (EUR, USD); amounts are in major units (1250.5 = €1,250.50). */
  currency: { currency: string }
  /** Values are ISO dates (YYYY-MM-DD) or, with `withTime`, ISO date-times. */
  date: { withTime?: boolean }
  checkbox: Record<string, never>
  select: { options: SelectOption[]; multiple?: boolean }
  status: { stages: Stage[] }
  member: { multiple?: boolean }
  /** `object` names what the relation points at (the module's own word: 'companies'), for its search. */
  record: { object: string; multiple?: boolean }
  email: Record<string, never>
  phone: Record<string, never>
  url: Record<string, never>
  /** An AI-computed value (text); never typed by hand. */
  ai: Record<string, never>
}

type AttributeOf<T extends AttributeType> = {
  id: string
  /** Stable machine name (the module's own, e.g. 'deal_value'). */
  slug: string
  title: string
  type: T
  config: AttributeConfigs[T]
  /** No inline editing (computed or owned elsewhere). */
  readonly: boolean
  /** A computed system attribute (last interaction, strength, who knows best): the record page's highlights. */
  system: boolean
}

/** An attribute (a column of the table, a field of the record page), discriminated by `type`. */
export type RecordAttribute = { [T in AttributeType]: AttributeOf<T> }[AttributeType]

/**
 * What a value of each type is. Select, member and record values are lists (empty = no value) whether
 * the attribute takes one or many; status is one stage id.
 */
export type ValueOf = {
  text: string | null
  number: number | null
  currency: number | null
  date: string | null
  checkbox: boolean
  select: string[]
  status: string | null
  member: MemberRef[]
  record: RecordRef[]
  email: string | null
  phone: string | null
  url: string | null
  ai: string | null
}
export type RecordValue = ValueOf[AttributeType]

/** One record as the table, board and record page show it. */
export type RecordRow = {
  id: string
  title: string
  subtitle?: string | null
  /** Avatar or logo URL; without one the record shows its initials. */
  image?: string | null
  /** Keyed by attribute id; a missing key reads as no value. */
  values: Record<string, RecordValue>
}

/** A visible column of a view (in order), with its width in px once someone resized it. */
export type ViewColumn = { attribute: string; width?: number }

export const FILTER_OPERATORS = [
  'contains',
  'not_contains',
  'is',
  'is_not',
  'starts_with',
  'eq',
  'neq',
  'gt',
  'gte',
  'lt',
  'lte',
  'on',
  'before',
  'after',
  'is_true',
  'is_false',
  'is_any_of',
  'is_none_of',
  'is_empty',
  'is_not_empty',
] as const
export type FilterOperator = (typeof FILTER_OPERATORS)[number]

/**
 * A filter's operand: text for text-like and dates (YYYY-MM-DD), a number for number/currency, option
 * or stage ids for select/status, refs for member/record (the query reads their ids; the title is for
 * showing the filter), none for is_empty / is_not_empty / is_true / is_false.
 */
export type FilterValue = string | number | string[] | Ref[] | null

/** One condition of a view; a view's clauses all hold (AND). */
export type FilterClause = { attribute: string; operator: FilterOperator; value: FilterValue }

export type SortDirection = 'asc' | 'desc'
/** One sort key of a view; earlier clauses win. */
export type SortClause = { attribute: string; direction: SortDirection }

export type ViewKind = 'table' | 'board'

/** What a view shows and how: the shape a saved view stores and a records query takes. */
export type ViewState = {
  name: string
  kind: ViewKind
  filters: FilterClause[]
  sorts: SortClause[]
  /** The status attribute the board groups by (null for a plain table). */
  groupBy: string | null
  /** Visible attributes in order; on the board the first three are the card's fields. */
  columns: ViewColumn[]
  /** The board's per-stage sum (a number or currency attribute), or none. */
  sumAttribute?: string | null
  /** Seen by the whole team (true) or only its author. */
  shared: boolean
}

/** A view someone saved. */
export type SavedView = ViewState & { id: string }

/** An AI-suggested value for an attribute, shown on the record page with Accept. */
export type AttributeSuggestion = {
  attribute: string
  value: RecordValue
  /** Where it came from, in the module's words ("From Jana's email, 12 Dec"). */
  source?: string | null
}

export const TIMELINE_KINDS = ['mail', 'meeting', 'call', 'note', 'task', 'stage'] as const
export type TimelineKind = (typeof TIMELINE_KINDS)[number]

/** One entry of a record's activity. */
export type TimelineItem = {
  id: string
  kind: TimelineKind
  /** ISO date-time. */
  at: string
  title: string
  /** Who did it (a member's or contact's name). */
  by?: string | null
  /** One more line (a mail's first sentence, the stage it moved to). */
  detail?: string | null
  href?: string | null
}

/** A list (pipeline) a record sits in, with its stage there. */
export type RecordListEntry = { id: string; title: string; stage: Stage | null; href?: string | null }

/** A group of related records (People at this company, its Deals). */
export type RelatedGroup = { id: string; title: string; records: (RecordRef & { href?: string | null; subtitle?: string | null })[] }

/** Searches members (member pickers and filters). */
export type SearchMembers = (query: string) => Promise<MemberRef[]>
/** Searches records a relation attribute may point at. */
export type SearchRecords = (attribute: RecordAttribute, query: string) => Promise<RecordRef[]>

/** The record page's tabs, in order (a tab shows only when its body is passed). */
export const RECORD_TABS = ['activity', 'notes', 'lists', 'related'] as const
export type RecordTab = (typeof RECORD_TABS)[number]

/** One choice in a picker: an option or stage (with its tone), a member or a record (with a picture). */
export type PickerOption = { id: string; title: string; color?: RecordColor; image?: string | null }
