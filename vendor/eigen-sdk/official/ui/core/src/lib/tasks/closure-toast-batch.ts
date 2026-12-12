/**
 * The batching of the task-closure toasts (plan/phase-projects-gtd.md "Delivery of toasts"): pure,
 * so the rule is specced without a browser. At most one toast per window (2 minutes) per tab;
 * closes that arrive inside the window wait and collapse into the next toast. A toast of one close
 * offers Applaud; a toast of several says who and how many and links to the projects page.
 */

/** One close as the presence heartbeat returns it (src/lib/server/tasks/closures.ts ClosureToast). */
export type ClosureToastItem = {
  id: string
  who: { id: string; name: string; picture: string | null }
  title: string | null
  shared: boolean
}

export type ClosureToastView =
  | { kind: 'single'; closure: ClosureToastItem }
  | { kind: 'many'; who: ClosureToastItem['who']; others: number; tasks: number }

export type ClosureToastQueue = { pending: ClosureToastItem[]; lastShownAt: number | null }

export const CLOSURE_TOAST_WINDOW_MS = 2 * 60_000

export const emptyClosureToastQueue = (): ClosureToastQueue => ({ pending: [], lastShownAt: null })

/** Adds what a beat returned (a close already waiting is not added twice). */
export function enqueueClosures(q: ClosureToastQueue, closures: readonly ClosureToastItem[]): ClosureToastQueue {
  const seen = new Set(q.pending.map((c) => c.id))
  return { ...q, pending: [...q.pending, ...closures.filter((c) => !seen.has(c.id))] }
}

/** The toast to show now, if any: the whole waiting batch once the window since the last toast is over. */
export function takeClosureToast(
  q: ClosureToastQueue,
  now: number,
  windowMs: number = CLOSURE_TOAST_WINDOW_MS,
): { toast: ClosureToastView | null; queue: ClosureToastQueue } {
  if (q.pending.length === 0) return { toast: null, queue: q }
  if (q.lastShownAt !== null && now - q.lastShownAt < windowMs) return { toast: null, queue: q }
  const [first, ...rest] = q.pending
  const toast: ClosureToastView =
    rest.length === 0
      ? { kind: 'single', closure: first! }
      : {
          kind: 'many',
          who: first!.who,
          others: new Set(q.pending.map((c) => c.who.id)).size - 1,
          tasks: q.pending.length,
        }
  return { toast, queue: { pending: [], lastShownAt: now } }
}
