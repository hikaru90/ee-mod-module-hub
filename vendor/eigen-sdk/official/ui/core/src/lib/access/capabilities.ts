/**
 * What the signed-in person may open and do (Contribute `2bda4814`: never
 * offer something that answers 403). The server computes one capability set
 * per request from the same predicates the route guards call
 * (src/lib/server/auth/capabilities.ts) and hands it to the shell; every
 * menu, tab and card decides what to show from that set alone — no component
 * looks at a role. Pure and shared by server and browser.
 */

export const CAPABILITIES = [
  /** Settings → Company (the company name and logo) and Settings → Domains. */
  'company.manage',
  /** Settings → Members & invites. */
  'members.manage',
  /** Settings → Co-workers: creating, changing and removing AI co-workers (plan/phase-ai-coworkers.md C5). */
  'coworkers.manage',
  /** Settings → AI usage: where the company's AI money goes (settings.ai_usage_overview). */
  'ai_usage.view',
  // No 'approvals.manage' (owner, 2026-11-27, Contribute a8494cc2): the approval-mode
  // settings page was removed; the mode is picked under the chat composer and PUT
  // /api/approvals/mode checks the role itself (isUserAdmin).
  /** Settings → Backups (the owner's alone, D11). */
  'backups.manage',
  /** Settings → Export: exporting everything the company owns (the owner's alone, plan/phase-export.md). */
  'export.manage',
  /** Settings → Updates: updating eigenEnterprise on this server. */
  'updates.manage',
  /** Settings → Security: the checks of this server, running them and accepting a finding. */
  'security.manage',
  /** Settings → Plugins: switching plugins on and off. */
  'modules.manage',
  /** The Website module's pages (/m/website/**). */
  'website.manage',
  /** Brand → Extract and the visual-set editor. */
  'brand.extract',
  /** Drive → GitHub: connecting GitHub repos (the token form). */
  'repos.manage',
  /** Drive: Run / Stop / Restart a web app folder on this server (plan/phase-drive-app-preview.md). */
  'drive.run_apps',
  /**
   * Business ledger → Archive: legal holds, the financial-institution setting and the full check.
   * Every member opens /ledger (no guard): they file documents and read what they may see there.
   */
  'ledger.manage',
] as const

export type Capability = (typeof CAPABILITIES)[number]

/** Every capability, true or false — never partial. */
export type Capabilities = Readonly<Record<Capability, boolean>>

/**
 * The pages a capability guards: their loads refuse (403, or a redirect away)
 * without it. A path not listed here is open to every signed-in member.
 */
export const GUARDED_PAGES: readonly { prefix: string; capability: Capability }[] = [
  { prefix: '/settings/company', capability: 'company.manage' },
  // The company's domains belong with its name: the same people manage them.
  { prefix: '/settings/domains', capability: 'company.manage' },
  { prefix: '/settings/members', capability: 'members.manage' },
  // No /settings/ai-usage guard (f869112e): every member opens it — the owner and admins see the
  // company's usage (ai_usage.view), a member their own (settings.my_ai_usage).
  // No /settings/approvals guard (owner, 2026-11-27, Contribute a8494cc2): the
  // approval-mode settings page was removed; the mode is picked under the chat
  // composer, and PUT /api/approvals/mode keeps its own admin check.
  { prefix: '/settings/backups', capability: 'backups.manage' },
  // Encrypting the server hands out a recovery code: the owner's alone, like backups.
  { prefix: '/settings/encryption', capability: 'backups.manage' },
  // Where Drive keeps its files (disk or an S3 bucket, plan/phase-drive-storage.md): owner and admins.
  { prefix: '/settings/drive-storage', capability: 'company.manage' },
  // The company's Google / Microsoft OAuth apps for modules' sign-in: owner and admins.
  { prefix: '/settings/sign-in-apps', capability: 'company.manage' },
  { prefix: '/settings/export', capability: 'export.manage' },
  { prefix: '/settings/updates', capability: 'updates.manage' },
  { prefix: '/settings/security', capability: 'security.manage' },
  { prefix: '/settings/modules', capability: 'modules.manage' },
  { prefix: '/m/website', capability: 'website.manage' },
  // Company brain › Overview (owner, 2026-12-04): counts across every audience are the admins'.
  { prefix: '/m/memory/overview', capability: 'company.manage' },
  { prefix: '/brand/extract', capability: 'brand.extract' },
  { prefix: '/brand/editor', capability: 'brand.extract' },
  { prefix: '/drive/github', capability: 'repos.manage' },
]

const under = (path: string, prefix: string) => path === prefix || path.startsWith(`${prefix}/`)

/** The capability a page needs, or null when every signed-in member may open it. */
export function pageCapability(path: string): Capability | null {
  let best: { capability: Capability; len: number } | null = null
  for (const page of GUARDED_PAGES) {
    if (under(path, page.prefix) && (!best || page.prefix.length > best.len)) {
      best = { capability: page.capability, len: page.prefix.length }
    }
  }
  return best?.capability ?? null
}

/** Whether a link to `path` may be offered to someone holding `caps`. */
export function canOpen(caps: Capabilities, path: string): boolean {
  const needed = pageCapability(path)
  return needed === null || caps[needed]
}
