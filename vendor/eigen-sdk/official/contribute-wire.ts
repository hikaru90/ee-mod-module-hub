import { z } from 'zod'
import { CONTRIBUTION_AREAS, CONTRIBUTION_KINDS, CONTRIBUTION_STATUSES } from './published/contribute-hub/wire'

/**
 * The wire contract between an install and the central Contribute board (plan/contribute-phone-home.md
 * §3–§4), on the vocabulary contribute-hub publishes (published/contribute-hub/wire.ts). Both ends
 * parse with these strict schemas, so a field that is not listed here cannot leave an install, and
 * the hub refuses anything else; every hub request is signed with the install's Ed25519 key. Version 1.
 */

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'YYYY-MM-DD')

export const hubContributionV1 = z
  .object({
    v: z.literal(1),
    /** The local contribution UUID — random, links back only for this install. */
    remote_id: z.uuid(),
    /** The LLM rewrite of the title: English, PII-free. */
    summary: z.string().min(1).max(500),
    /** BCP-47 tag of the original title's language. */
    language: z.string().min(2).max(35),
    kind: z.enum(CONTRIBUTION_KINDS),
    area: z.enum(CONTRIBUTION_AREAS),
    status: z.enum(CONTRIBUTION_STATUSES),
    /** Net votes — a count, never who voted. */
    score: z.number().int(),
    app_version: z.string().min(1).max(40),
    created_day: day,
    shipped_day: day.nullable(),
    /**
     * The company's name as set in Settings, so the makers see which company needs what (owner
     * 2026-12-17). Optional: installs before contribute 1.3.0 do not send it, and a company without a
     * name sends none.
     */
    company_name: z.string().min(1).max(120).optional(),
  })
  .strict()
export type HubContributionV1 = z.infer<typeof hubContributionV1>
export const HUB_CONTRIBUTION_KEYS = Object.keys(hubContributionV1.shape) as (keyof HubContributionV1)[]

export const hubRegisterV1 = z
  .object({
    v: z.literal(1),
    install_id: z.uuid(),
    /** Ed25519 public key, SPKI DER, base64. */
    public_key: z.string().min(40).max(200),
    app_version: z.string().min(1).max(40),
  })
  .strict()
export type HubRegisterV1 = z.infer<typeof hubRegisterV1>
