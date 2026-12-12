import {
  emptyClosureToastQueue,
  enqueueClosures,
  takeClosureToast,
  type ClosureToastItem,
  type ClosureToastView,
} from './closure-toast-batch'

/**
 * The task-closure toasts of this tab (plan/phase-projects-gtd.md "Delivery of toasts"): fed by the
 * presence heartbeat's answer (SelfPresence hands over { closures, closureCursor }), batched by
 * closure-toast-batch.ts, shown by closure-toast.svelte. Applaud is tasks.applaud through
 * POST /api/tasks/closures/{id}/applause. Started on mount, stopped on destroy; no effects.
 */

export type ClosureCursor = { at: string; id: string }
export type ClosureToastsFetch = (input: string, init: RequestInit) => Promise<Response>

/** A toast stays this long unless dismissed (or replaced by the next batch). */
const SHOW_MS = 20_000
/** Closes held inside the window are looked at again this often. */
const TICK_MS = 15_000

export class ClosureToasts {
  #queue = emptyClosureToastQueue()
  #cursor: ClosureCursor | null = null
  #toast = $state<ClosureToastView | null>(null)
  #applauded = $state(false)
  #saving = $state(false)
  #error = $state<string | null>(null)
  #tick: ReturnType<typeof setInterval> | null = null
  #hide: ReturnType<typeof setTimeout> | null = null

  constructor(private readonly env: { fetch: ClosureToastsFetch; now: () => number }) {}

  get toast(): ClosureToastView | null {
    return this.#toast
  }
  get applauded(): boolean {
    return this.#applauded
  }
  get saving(): boolean {
    return this.#saving
  }
  get error(): string | null {
    return this.#error
  }

  /** What the next beat sends: null on the first beat (the server starts the cursor at now). */
  readonly cursor = (): ClosureCursor | null => this.#cursor

  /** A beat's answer. */
  readonly receive = (closures: ClosureToastItem[], cursor: ClosureCursor): void => {
    this.#cursor = cursor
    this.#queue = enqueueClosures(this.#queue, closures)
    this.#flush()
  }

  start(): void {
    this.#tick ??= setInterval(() => this.#flush(), TICK_MS)
  }

  stop(): void {
    if (this.#tick) clearInterval(this.#tick)
    if (this.#hide) clearTimeout(this.#hide)
    this.#tick = this.#hide = null
  }

  dismiss(): void {
    if (this.#hide) clearTimeout(this.#hide)
    this.#hide = null
    this.#toast = null
  }

  async applaud(): Promise<void> {
    const t = this.#toast
    if (!t || t.kind !== 'single' || this.#saving || this.#applauded) return
    this.#saving = true
    this.#error = null
    try {
      const res = await this.env.fetch(`/api/tasks/closures/${encodeURIComponent(t.closure.id)}/applause`, { method: 'POST' })
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { error?: unknown } | null
        this.#error = typeof body?.error === 'string' ? body.error : `Applause could not be sent (HTTP ${res.status}).`
        return
      }
      if (this.#toast === t) this.#applauded = true
    } catch (err) {
      this.#error = `Applause could not be sent: ${err instanceof Error ? err.message : String(err)}`
    } finally {
      this.#saving = false
    }
  }

  #flush(): void {
    const { toast, queue } = takeClosureToast(this.#queue, this.env.now())
    this.#queue = queue
    if (!toast) return
    this.#toast = toast
    this.#applauded = false
    this.#error = null
    if (this.#hide) clearTimeout(this.#hide)
    this.#hide = setTimeout(() => this.dismiss(), SHOW_MS)
  }
}
