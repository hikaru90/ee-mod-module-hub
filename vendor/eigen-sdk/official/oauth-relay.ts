/**
 * The host's OAuth protocol for the makers' sign-in relay (connect-hub, plan/phase-connect-relay.md):
 * the relay's logic (states, handoffs, allowlisted scopes, counts) is the module's; the protocol
 * (Google / Microsoft endpoints, PKCE, token answers), this instance's own sign-in apps (Settings →
 * Sign-in apps or env) and the relay's seal (TENANT_MASTER_KEY) are host-held. Types are structural:
 * a client and its settings are the host's values, passed back as they came.
 */

import type { OAuthProviderId } from './oauth'

/** The providers the host speaks OAuth with (the host proves its list equals this). */
export const OAUTH_PROVIDERS = ['google', 'microsoft'] as const satisfies readonly OAuthProviderId[]

export type OAuthFetch = typeof fetch

/** A provider's resolved client settings on this instance (host value; `configured` is what a module reads). */
export type OAuthClientSettings = { configured: boolean }
/** A provider's client (host value): what the protocol calls take. */
export type OAuthClient = { provider: OAuthProviderId }

export type OAuthTokenSet = { accessToken: string; refreshToken: string | null; expiresAt: Date; idToken: string | null; grantedScopes: string[] | null }
export type OAuthRefreshOutcome = { kind: 'ok'; tokens: OAuthTokenSet } | { kind: 'revoked'; message: string } | { kind: 'refused'; message: string }

export type RelaySealColumn = 'state_verifier' | 'handoff_payload'
/** Seals a relay row's value bound to its column, row and install (it cannot be moved to another row). */
export type RelaySeal = {
  seal(value: string, column: RelaySealColumn, rowId: string, installId: string): string
  open(sealed: string, column: RelaySealColumn, rowId: string, installId: string): string
}

export type OAuthRelay = {
  /** The provider's name for people ("Google"). */
  label(provider: OAuthProviderId): string
  /** The scopes that give the account's address and a refresh token. */
  identityScopes(provider: OAuthProviderId): readonly string[]
  /** This instance's own app for the provider, read at use time. */
  settings(provider: OAuthProviderId): Promise<OAuthClientSettings>
  /** The client from settings; throws the host's OAuth error (not_configured) when they are missing or conflict. */
  client(provider: OAuthProviderId, settings: OAuthClientSettings): OAuthClient
  newPkce(): { verifier: string; challenge: string }
  newState(): string
  authorizationUrl(client: OAuthClient, input: { redirectUri: string; scopes: readonly string[]; state: string; challenge: string }): string
  /** Code → tokens (PKCE); a sign-in without a refresh token throws the host's OAuth error (upstream). */
  exchangeCode(
    client: OAuthClient,
    input: { code: string; verifier: string; redirectUri: string; scopes: readonly string[] },
    fetch: OAuthFetch,
    now: Date,
  ): Promise<OAuthTokenSet & { refreshToken: string }>
  accountEmail(provider: OAuthProviderId, tokens: OAuthTokenSet, fetch: OAuthFetch): Promise<string | null>
  refreshGrant(client: OAuthClient, refreshToken: string, scopes: readonly string[] | null, fetch: OAuthFetch, now: Date): Promise<OAuthRefreshOutcome>
  /** The relay seal (TENANT_MASTER_KEY); rejects when the key is not set. */
  seal(): Promise<RelaySeal>
  /** The host's OAuth failure as code + message (never a secret), or null for any other error. */
  oauthError(err: unknown): { code: string; message: string } | null
}
