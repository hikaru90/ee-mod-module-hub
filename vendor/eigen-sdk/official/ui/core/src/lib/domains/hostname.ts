/**
 * The one hostname rule on the kernel side (plan/domains-one-claim.md D2) lives in the SDK
 * (contracts/sdk/official/hostname.ts) so official modules on the SDK use the same rule; the core
 * and modules not yet on the SDK read it here.
 */
export {
  HOSTNAME,
  HOSTNAME_MAX_LENGTH,
  hostnameSchema,
  isHostname,
  registrableDomainOf,
} from 'eigen-sdk/official/hostname'
