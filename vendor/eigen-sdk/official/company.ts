import type { OfficialModuleContext } from './module'

/**
 * The company as an official module may read it (plan/phase-module-repos.md R3): who owns it (the
 * account company-level AI calls are attributed to: its settings hold the company's AI provider and
 * model) and the language a person reads generated text in. Injected as `ctx.company`;
 * `companyOf(ctx)` reads it and fails loud where no host injected one.
 */
export type ModuleCompany = {
  /** The owner's user id; null while the company has no owner yet (then no provider, no model). */
  ownerId(): Promise<string | null>
  /**
   * The language a person reads generated text in (their preferred language, Settings; English
   * without a preference): a language code for `outputLanguageInstruction` / `assertOutputScript`.
   */
  outputLanguage(personId: string): Promise<string>
}

export type WithCompany = { company: ModuleCompany }

/** The company service of this module's context; throws when the host injected none. */
export function companyOf(ctx: OfficialModuleContext): ModuleCompany {
  const company = (ctx as OfficialModuleContext & Partial<WithCompany>).company
  if (!company) throw new Error(`module ${ctx.moduleId}: its context has no company service (the core's module host injects ctx.company)`)
  return company
}

// ── appended (brand on the SDK): the company logo ──────────────────────────────────────────────

/** The company logo (Settings → Company) as bytes and its image type. */
export type CompanyLogo = { bytes: Uint8Array; mime: string }

export type ModuleCompanyLogo = {
  /** The current logo; null when none is set. Throws when one is set but its file is missing (never a stand-in). */
  current(): Promise<CompanyLogo | null>
}

export type WithCompanyLogo = { companyLogo: ModuleCompanyLogo }

/** The company-logo service of this module's context; throws when the host injected none. */
export function companyLogoOf(ctx: OfficialModuleContext): ModuleCompanyLogo {
  const logo = (ctx as OfficialModuleContext & Partial<WithCompanyLogo>).companyLogo
  if (!logo) throw new Error(`module ${ctx.moduleId}: its context has no company logo service (the core's module host injects ctx.companyLogo)`)
  return logo
}

// ── appended (website on the SDK): the company's website founding and its public look ────────────

/** The welcome's founding interview answers (the core's FoundingInterviewAnswers). */
export type FoundingAnswers = { tone?: string; companyName?: string; positioning?: string }

/** What founding did (the core's FoundingRecordResult). */
export type FoundingResult =
  | { skipped: true }
  | { skipped: false; journeyId: string; executed: number; approvalPending: number; completed: boolean }

/** The active brand visual set's tokens (the core's ActiveVisualTokens); null = the app's own style. */
export type CompanyVisualTokens = { cssVars: Record<string, string>; darkCssVars: Record<string, string> | null }

export type ModuleCompanySite = {
  /**
   * The founding interview as one act (the core's foundCompanyWebsite, the welcome wizard's too): its
   * artifacts run as `principal` through the registry; publishes wait on the approval gate. An already
   * founded company is refused with the tool error `invalid_input`.
   */
  found(principal: import('./tools').ToolPrincipal, answers: FoundingAnswers): Promise<FoundingResult>
  /** Records that the company skipped the website step of onboarding (the first skip stays). */
  skipFounding(principalId: string): Promise<void>
  /** The active brand visual set's tokens (Brand writes them; the core reads them for every page). */
  visualTokens(): Promise<CompanyVisualTokens | null>
}

export type WithCompanySite = { companySite: ModuleCompanySite }

/** The company-site service of this module's context; throws when the host injected none. */
export function companySiteOf(ctx: OfficialModuleContext): ModuleCompanySite {
  const site = (ctx as OfficialModuleContext & Partial<WithCompanySite>).companySite
  if (!site) throw new Error(`module ${ctx.moduleId}: its context has no company-site service (the core's module host injects ctx.companySite)`)
  return site
}
