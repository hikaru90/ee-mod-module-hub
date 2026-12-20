// Published by the contribute module (plan/phase-module-repos.md R5): the types of its ports. Imports
// nothing; the SDK carries a byte copy in contracts/sdk/official/published/contribute/ (published.spec).

/**
 * `contribute.install-identity`: the install's one signed identity with the makers' hubs
 * (plan/contribute-phone-home.md §4): its Ed25519 key, sealed beside the company root key, and its
 * registration with the central board at CONTRIBUTE_HUB_URL (no default). The core composes the
 * module hub's publish signer ($lib/server/module-hub/publish-port.ts) from it, so it does not import
 * Contribute. (Traces are never sent anywhere: the trace-hub transport is gone, hubs-to-cloud D1.)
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

export type ContributeInstallIdentity = {
  /** This install's key (made and sealed on first use). */
  installKey(): Promise<ContributeInstallKey>
}
