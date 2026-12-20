/**
 * The core's generic records UI (plan/phase-crm.md C2): table, board, toolbar and record page over one
 * view model (./types.ts). The kernel owns how records look; modules (the CRM first) pass their data in
 * and get callbacks out, through the official-module kit (contracts/sdk/official/ui).
 */
export type * from './types'
export { ATTRIBUTE_TYPES, FILTER_OPERATORS, RECORD_COLORS, TIMELINE_KINDS } from './types'
export {
  applyView,
  clauseIsComplete,
  compareValues,
  matches,
  moveColumn,
  newClause,
  OPERATORS_BY_TYPE,
  operandKind,
  resizeColumn,
  sortBy,
  toggleColumn,
  UNARY_OPERATORS,
  viewsDiffer,
  withOperator,
  type OperandKind,
} from './view'
export { formatCurrency, formatDate, operatorLabel, TONE, valueText } from './format'
export { default as RecordsTable } from './records-table.svelte'
export { default as RecordsBoard } from './records-board.svelte'
export { default as RecordsToolbar } from './records-toolbar.svelte'
export { default as RecordPage } from './record-page.svelte'
export { RECORD_TABS, type RecordTab, type PickerOption } from './types'
export { default as RecordTimeline } from './record-timeline.svelte'
export { default as RecordFields } from './record-fields.svelte'
export { default as RecordHighlights } from './record-highlights.svelte'
export { default as RecordLists } from './record-lists.svelte'
export { default as RelatedRecords } from './related-records.svelte'
export { default as ValueDisplay } from './editors/value-display.svelte'
export { default as ValueEditor } from './editors/value-editor.svelte'
export { default as EditPopover } from './editors/edit-popover.svelte'
export { default as OptionPicker } from './editors/option-picker.svelte'
export { default as AttributeTypeIcon } from './type-icon.svelte'
