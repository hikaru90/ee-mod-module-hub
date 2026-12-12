// Published by the contribute module (plan/phase-module-repos.md R5): the types of its ports. Imports
// nothing; the SDK carries a byte copy in contracts/sdk/official/published/contribute/ (published.spec).

/**
 * `contribute.install-identity`: the install's one signed identity with the makers' hubs
 * (plan/contribute-phone-home.md §4): its Ed25519 key, sealed beside the company root key, and its
 * registration with the central board at CONTRIBUTE_HUB_URL (no default). The core composes the
 * traces phone-home ($lib/server/traces/contribute-hub.ts) and the module hub's publish signer
 * ($lib/server/module-hub/publish-port.ts) from it, so neither imports Contribute.
 */
export type ContributeInstallKey = {
  installId: string
  /** Ed25519 public key, SPKI DER, base64 (what the hub stores). */
  publicKey: string
  /** Ed25519 private key, PKCS8 DER, base64 (only ever in memory and in the sealed file). */
  privateKey: string
}

/** The hub's answer to a signed request. */
export type InstallHubResponse = { status: number; text: string }

/**
 * The central board as the traces exporter reaches it (plan/traces-phone-home.md §3), signed with the
 * install key. Structurally the core's TraceHub ($lib/traces/transport; official-sdk.ts proves it).
 */
export type InstallTraceHub = {
  config(): { ok: true } | { ok: false; message: string }
  /** The install is registered with the hub and not refused. */
  ready(): Promise<{ ok: true } | { ok: false; revoked: boolean; message: string }>
  /** A signed request; throws when there is no answer. */
  send(req: { method: 'POST' | 'DELETE'; path: string; body: string }): Promise<InstallHubResponse>
  /** 401: the hub does not know this install (any more) — register again next tick. */
  unauthorized(): Promise<void>
}

export type ContributeInstallIdentity = {
  /** This install's key (made and sealed on first use). */
  installKey(): Promise<ContributeInstallKey>
  /** The central board at CONTRIBUTE_HUB_URL as the traces exporter reaches it, signed with the install key. */
  traceHub: InstallTraceHub
}
