/**
 * The records UI's few repeated class strings: one place, so the table, board, toolbar and record page
 * stay one look (neutral surfaces, hairline borders, pill controls, dense text).
 */

/** A row of a popover menu (header menus, pickers' footers). */
export const MENU_ITEM =
  'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm text-foreground hover:bg-muted focus-visible:bg-muted focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50'

/** A quiet pill control of the toolbar (Filter, Sort, Fields). */
export const TOOL_BUTTON =
  'surface-light inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none'


/** A plain field inside a popover (filter operands, view name). */
export const FIELD =
  'h-7 w-full min-w-0 rounded-md border border-input bg-transparent px-2 text-xs text-foreground outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring'

/** A native select inside a popover. */
export const SELECT =
  'h-7 min-w-0 rounded-md border border-input bg-transparent px-1.5 text-xs text-foreground outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring'
