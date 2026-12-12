/**
 * Where someone is working (plan/phase-multiplayer-presence.md): the shared
 * contract between a tab's heartbeat, the server's tracker and the live
 * presence feed. Pure types + validation of shape (structure only — the page
 * declares its item, nothing is inferred from text).
 */

// The contract is the SDK's (contracts/sdk/official/presence.ts: Messages' heartbeat rules use the
// same parser); re-exported here, one source.
export {
  DASHBOARD_AREA,
  parseWhereReport,
  sameWhere,
  WHERE_ITEM_KINDS,
  type WhereItem,
  type WhereItemKind,
  type WhereReport,
  type WhereView,
} from 'eigen-sdk/official/presence'
