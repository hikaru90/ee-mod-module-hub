import type { OfficialModuleContext } from './module'

/**
 * Bell notices of an official module (coreApi 1.7.0; wish 82d4a652): an item in one person's
 * notification inbox — the top bar's bell, notifications.inbox for the CLI and the agent, marked
 * read with notifications.mark_read. The core stores it (one per module, person and `key`: the
 * module's idempotency key, so the same notice is never added twice) and sends a newly added one to
 * the person's devices too, as the core's own notices do. The bell shows a module's notices of the
 * last 14 days (kind `module`).
 *
 * The core's module host injects the service as `ctx.notifications`; `notificationsOf(ctx)` binds it
 * to the module and fails loud where no host injected one. Invalid input (no key or title, an href
 * that is not a path in the app) throws.
 */

export type ModuleNoticeInput = {
  /** The module's idempotency key (≤ 200 characters), e.g. `call:<id>:added`. */
  key: string
  /** One line (≤ 200 characters), e.g. "Ana added you to a call". */
  title: string
  /** One line under it (≤ 1000 characters); left out: none. */
  detail?: string
  /** Where the bell opens it: a path in the app, starting with one "/". */
  href: string
}

/** `added` false: the module already put this key into the person's inbox (nothing changed, no push). */
export type NotifyResult = { added: boolean }

export type ModuleNotifications = {
  notify(personId: string, notice: ModuleNoticeInput): Promise<NotifyResult>
}

/** What the core's module host injects: the same, with the module named. */
export type HostNotifications = {
  notify(moduleId: string, personId: string, notice: ModuleNoticeInput): Promise<NotifyResult>
}

/** What the host adds to a module's context for this service. */
export type WithNotifications = { notifications: HostNotifications }

/** The bell notices of this module's context; throws when the host injected none. */
export function notificationsOf(ctx: OfficialModuleContext): ModuleNotifications {
  const s = (ctx as OfficialModuleContext & Partial<WithNotifications>).notifications
  if (!s) throw new Error(`module ${ctx.moduleId}: its context has no notifications service (the core's module host injects ctx.notifications)`)
  return { notify: (personId, notice) => s.notify(ctx.moduleId, personId, notice) }
}
