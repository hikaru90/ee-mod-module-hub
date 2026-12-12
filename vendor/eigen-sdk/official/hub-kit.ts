/**
 * The SDK for the makers' hub modules (module-hub; plan/phase-upgrades-u2.md §6–§7): everything in the
 * official barrel plus the U2 contracts (byte copies in ./u2, official-sdk.spec checks them against
 * contracts/), the box ↔ hub wire and the hub's host services. Its own entry, `eigen-sdk/official/hub-kit`,
 * because module-manifest needs the npm package js-yaml: the main barrel stays free of it, so other
 * modules' bundles (and their browser islands) never pull it in.
 */
export * from './index'
// The U2 bundle byte copy and blob-hash.ts both export sha256Hex (same bytes → hex); blob-hash's wins here.
export { sha256Hex } from './blob-hash'
export * from './u2/module-bundle'
export * from './u2/module-manifest'
export * from './u2/module-receipt'
export * from './u2/module-workload'
export { scanSecrets } from './u2/oss-operator-secret-keys.mjs'
export * from './module-hub-wire'
export * from './module-hub'
