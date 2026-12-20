/**
 * Filters, sorts and columns of a records view, as pure functions over the view model (./types.ts).
 * The CRM's records query takes the same FilterClause / SortClause shapes on the server; `applyView`
 * here is the same rule over rows already in the browser (small lists, previews, specs).
 */
import type {
  AttributeType,
  FilterClause,
  FilterOperator,
  FilterValue,
  RecordAttribute,
  RecordRow,
  RecordValue,
  Ref,
  SortClause,
  ViewColumn,
  ViewState,
} from './types'

const TEXT_OPS: FilterOperator[] = ['contains', 'not_contains', 'is', 'is_not', 'starts_with', 'is_empty', 'is_not_empty']
const NUMBER_OPS: FilterOperator[] = ['eq', 'neq', 'gt', 'gte', 'lt', 'lte', 'is_empty', 'is_not_empty']
const DATE_OPS: FilterOperator[] = ['on', 'before', 'after', 'is_empty', 'is_not_empty']
const SET_OPS: FilterOperator[] = ['is_any_of', 'is_none_of', 'is_empty', 'is_not_empty']

/** Which operators a filter on an attribute of each type offers, the first being the default. */
export const OPERATORS_BY_TYPE: Record<AttributeType, readonly FilterOperator[]> = {
  text: TEXT_OPS,
  email: TEXT_OPS,
  phone: TEXT_OPS,
  url: TEXT_OPS,
  ai: TEXT_OPS,
  number: NUMBER_OPS,
  currency: NUMBER_OPS,
  date: DATE_OPS,
  checkbox: ['is_true', 'is_false'],
  select: SET_OPS,
  status: SET_OPS,
  member: SET_OPS,
  record: SET_OPS,
}

/** Operators that take no operand. */
export const UNARY_OPERATORS: ReadonlySet<FilterOperator> = new Set(['is_empty', 'is_not_empty', 'is_true', 'is_false'])

/** What kind of operand a filter on this attribute with this operator takes. */
export type OperandKind = 'none' | 'text' | 'number' | 'date' | 'options' | 'refs'
export function operandKind(type: AttributeType, operator: FilterOperator): OperandKind {
  if (UNARY_OPERATORS.has(operator)) return 'none'
  switch (type) {
    case 'number':
    case 'currency':
      return 'number'
    case 'date':
      return 'date'
    case 'select':
    case 'status':
      return 'options'
    case 'member':
    case 'record':
      return 'refs'
    case 'checkbox':
      return 'none'
    default:
      return 'text'
  }
}

/** The empty operand of a kind. */
export function emptyOperand(kind: OperandKind): FilterValue {
  if (kind === 'options' || kind === 'refs') return []
  if (kind === 'text' || kind === 'date') return ''
  return null
}

/** A new clause on `attribute` with its type's default operator. */
export function newClause(attribute: RecordAttribute): FilterClause {
  const operator = OPERATORS_BY_TYPE[attribute.type][0]
  return { attribute: attribute.id, operator, value: emptyOperand(operandKind(attribute.type, operator)) }
}

/** The clause with another operator; the operand is kept when its kind stays the same. */
export function withOperator(attribute: RecordAttribute, clause: FilterClause, operator: FilterOperator): FilterClause {
  const same = operandKind(attribute.type, clause.operator) === operandKind(attribute.type, operator)
  return { ...clause, operator, value: same ? clause.value : emptyOperand(operandKind(attribute.type, operator)) }
}

/** Whether a clause is complete enough to filter by (an operand where one is needed). */
export function clauseIsComplete(attribute: RecordAttribute, clause: FilterClause): boolean {
  if (!OPERATORS_BY_TYPE[attribute.type].includes(clause.operator)) return false
  const kind = operandKind(attribute.type, clause.operator)
  const v = clause.value
  switch (kind) {
    case 'none':
      return true
    case 'number':
      return typeof v === 'number' && Number.isFinite(v)
    case 'text':
    case 'date':
      return typeof v === 'string' && v.trim() !== ''
    case 'options':
    case 'refs':
      return Array.isArray(v) && v.length > 0
  }
}

const isEmptyValue = (value: RecordValue | undefined): boolean =>
  value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0)

const idsOf = (value: RecordValue | undefined): string[] => {
  if (Array.isArray(value)) return value.map((v) => (typeof v === 'string' ? v : v.id))
  if (typeof value === 'string') return [value]
  return []
}
const operandIds = (v: FilterValue): string[] => (Array.isArray(v) ? v.map((x) => (typeof x === 'string' ? x : (x as Ref).id)) : [])

/** Whether one row's value meets one complete clause (the records query's rule, in the browser). */
export function matches(attribute: RecordAttribute, value: RecordValue | undefined, clause: FilterClause): boolean {
  const op = clause.operator
  if (op === 'is_empty') return attribute.type === 'checkbox' ? value !== true : isEmptyValue(value)
  if (op === 'is_not_empty') return attribute.type === 'checkbox' ? value === true : !isEmptyValue(value)
  if (op === 'is_true') return value === true
  if (op === 'is_false') return value !== true
  switch (operandKind(attribute.type, op)) {
    case 'text': {
      const have = typeof value === 'string' ? value.toLocaleLowerCase() : ''
      const want = String(clause.value ?? '').toLocaleLowerCase()
      if (op === 'contains') return have.includes(want)
      if (op === 'not_contains') return !have.includes(want)
      if (op === 'is') return have === want
      if (op === 'is_not') return have !== want
      if (op === 'starts_with') return have.startsWith(want)
      break
    }
    case 'number': {
      if (typeof value !== 'number') return op === 'neq'
      const want = clause.value as number
      if (op === 'eq') return value === want
      if (op === 'neq') return value !== want
      if (op === 'gt') return value > want
      if (op === 'gte') return value >= want
      if (op === 'lt') return value < want
      if (op === 'lte') return value <= want
      break
    }
    case 'date': {
      if (typeof value !== 'string' || value === '') return false
      const day = value.slice(0, 10)
      const want = String(clause.value).slice(0, 10)
      if (op === 'on') return day === want
      if (op === 'before') return day < want
      if (op === 'after') return day > want
      break
    }
    case 'options':
    case 'refs': {
      const have = idsOf(value)
      const want = operandIds(clause.value)
      const any = have.some((id) => want.includes(id))
      if (op === 'is_any_of') return any
      if (op === 'is_none_of') return !any
      break
    }
    case 'none':
      break
  }
  throw new Error(`records filter: operator ${op} does not apply to a ${attribute.type} attribute`)
}

/** Orders two values of an attribute (no value sorts last in both directions). */
export function compareValues(attribute: RecordAttribute, a: RecordValue | undefined, b: RecordValue | undefined): number {
  const ea = isEmptyValue(a)
  const eb = isEmptyValue(b)
  if (ea || eb) return ea === eb ? 0 : ea ? 1 : -1
  switch (attribute.type) {
    case 'number':
    case 'currency':
      return (a as number) - (b as number)
    case 'checkbox':
      return Number(a === true) - Number(b === true)
    case 'status': {
      const order = attribute.config.stages.map((s) => s.id)
      return order.indexOf(a as string) - order.indexOf(b as string)
    }
    case 'select': {
      const order = attribute.config.options.map((o) => o.id)
      return order.indexOf((a as string[])[0]) - order.indexOf((b as string[])[0])
    }
    case 'member':
    case 'record':
      return (a as Ref[])[0].title.localeCompare((b as Ref[])[0].title)
    default:
      return String(a).localeCompare(String(b))
  }
}

/** The attribute a clause names, or a loud error (a view must only name attributes that exist). */
export function attributeOf(attributes: readonly RecordAttribute[], id: string): RecordAttribute {
  const found = attributes.find((a) => a.id === id)
  if (!found) throw new Error(`records view names attribute ${id}, which is not among the ${attributes.length} attributes given`)
  return found
}

/** The rows a view shows, in its order: complete filter clauses (AND), then the sorts. */
export function applyView(rows: readonly RecordRow[], attributes: readonly RecordAttribute[], view: Pick<ViewState, 'filters' | 'sorts'>): RecordRow[] {
  const filters = view.filters
    .map((clause) => ({ clause, attribute: attributeOf(attributes, clause.attribute) }))
    .filter(({ attribute, clause }) => clauseIsComplete(attribute, clause))
  const sorts = view.sorts.map((s) => ({ ...s, attribute: attributeOf(attributes, s.attribute) }))
  const kept = rows.filter((row) => filters.every(({ attribute, clause }) => matches(attribute, row.values[attribute.id], clause)))
  if (!sorts.length) return kept
  return kept
    .map((row, index) => ({ row, index }))
    .sort((x, y) => {
      for (const s of sorts) {
        const c = compareValues(s.attribute, x.row.values[s.attribute.id], y.row.values[s.attribute.id])
        // Empty values stay last whatever the direction.
        const emptyX = isEmptyValue(x.row.values[s.attribute.id])
        const emptyY = isEmptyValue(y.row.values[s.attribute.id])
        if (c !== 0) return emptyX || emptyY ? c : s.direction === 'asc' ? c : -c
      }
      return x.index - y.index
    })
    .map((x) => x.row)
}

/** The sorts after "sort by this column": it becomes the first key, in `direction`. */
export function sortBy(sorts: readonly SortClause[], attribute: string, direction: SortClause['direction']): SortClause[] {
  return [{ attribute, direction }, ...sorts.filter((s) => s.attribute !== attribute)]
}

/** Columns with one moved before another (or to the end with `before` null). */
export function moveColumn(columns: readonly ViewColumn[], attribute: string, before: string | null): ViewColumn[] {
  const moving = columns.find((c) => c.attribute === attribute)
  if (!moving || attribute === before) return [...columns]
  const rest = columns.filter((c) => c.attribute !== attribute)
  const at = before === null ? rest.length : rest.findIndex((c) => c.attribute === before)
  if (at < 0) return [...columns]
  return [...rest.slice(0, at), moving, ...rest.slice(at)]
}

/** Columns with one shown (at the end) or hidden. */
export function toggleColumn(columns: readonly ViewColumn[], attribute: string, visible: boolean): ViewColumn[] {
  const has = columns.some((c) => c.attribute === attribute)
  if (visible) return has ? [...columns] : [...columns, { attribute }]
  return columns.filter((c) => c.attribute !== attribute)
}

/** Columns with one resized (px, clamped to MIN_COLUMN_WIDTH..MAX_COLUMN_WIDTH). */
export const MIN_COLUMN_WIDTH = 80
export const MAX_COLUMN_WIDTH = 640
export const DEFAULT_COLUMN_WIDTH = 180
export function resizeColumn(columns: readonly ViewColumn[], attribute: string, width: number): ViewColumn[] {
  const w = Math.round(Math.min(MAX_COLUMN_WIDTH, Math.max(MIN_COLUMN_WIDTH, width)))
  return columns.map((c) => (c.attribute === attribute ? { ...c, width: w } : c))
}

/** Whether two views differ in anything a save would keep. */
export function viewsDiffer(a: ViewState, b: ViewState): boolean {
  const pick = (v: ViewState) => ({
    name: v.name,
    kind: v.kind,
    filters: v.filters,
    sorts: v.sorts,
    groupBy: v.groupBy,
    columns: v.columns,
    sumAttribute: v.sumAttribute ?? null,
    shared: v.shared,
  })
  return JSON.stringify(pick(a)) !== JSON.stringify(pick(b))
}
