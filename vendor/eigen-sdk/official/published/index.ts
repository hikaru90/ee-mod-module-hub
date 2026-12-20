import type { DashboardSectionContribution } from '../dashboard'
import { dashboardSections as recapSections } from './recap/dashboard'
import type { ShellContribution } from '../shell'
import { shell as brandShell } from './brand/shell'
import { shell as calendarShell } from './calendar/shell'
import { shell as callsShell } from './calls/shell'
import { shell as connectHubShell } from './connect-hub/shell'
import { shell as contactsShell } from './contacts/shell'
import { shell as contributeShell } from './contribute/shell'
import { shell as contributeHubShell } from './contribute-hub/shell'
import { shell as coworkersShell } from './coworkers/shell'
import { shell as crmShell } from './crm/shell'
import { shell as demoShell } from './demo/shell'
import { shell as domainsShell } from './domains/shell'
import { shell as driveShell } from './drive/shell'
import { shell as messagesShell } from './messages/shell'
import { shell as moduleHubShell } from './module-hub/shell'
import { shell as recapShell } from './recap/shell'
import { shell as reposShell } from './repos/shell'
import { shell as searchConsoleShell } from './search-console/shell'
import { shell as supportShell } from './support/shell'
import { shell as traceHubShell } from './trace-hub/shell'
import { shell as tracesShell } from './traces/shell'
import { shell as websiteShell } from './website/shell'

/**
 * Everything official modules publish to the core (plan/phase-module-repos.md R5): one directory per
 * module, each a byte copy of that module's `published/` (published.spec checks the copies). Adding
 * a module adds one import here.
 */

/** Every published dashboard section, in module order (the core places each after its `after`). */
export const PUBLISHED_DASHBOARD_SECTIONS = [...recapSections] as const satisfies readonly DashboardSectionContribution[]

/** Every official module's shell contribution (routes, icon, blurb, events), in module-id order. */
export const PUBLISHED_SHELL = [
  brandShell,
  calendarShell,
  callsShell,
  connectHubShell,
  contactsShell,
  contributeShell,
  contributeHubShell,
  coworkersShell,
  crmShell,
  demoShell,
  domainsShell,
  driveShell,
  messagesShell,
  moduleHubShell,
  recapShell,
  reposShell,
  searchConsoleShell,
  supportShell,
  traceHubShell,
  tracesShell,
  websiteShell,
] as const satisfies readonly ShellContribution[]
// Appended (repos on the SDK): repos publishes the types of its port `repos.connected` (no dashboard section).
export type { ConnectedRepoBrief, ReposConnectedPort } from './repos/ports'
// ── wave 5 groundwork (appended): co-workers' presence port and @handle; calls' call line and its
// call-button embed (Messages reads these, never Calls' or Co-workers' code).
export {
  COWORKERS_PRESENCE_PORT,
  type CoworkerPresenceStatus,
  type CoworkersPresencePort,
  type PresenceBoard,
} from './coworkers/ports'
export { COWORKER_EMAIL_DOMAIN, coworkerEmail, coworkerSlugFromEmail, handlesOf, mentionedIds, mentionHandleOf, mentionNamesOf } from './coworkers/handle'
export { callLineLabel, durationLabel, type CallLine } from './calls/format'
export { CALL_BUTTON_EMBED, type CallButtonEmbedProps } from './calls/embeds'
// ── calls on the SDK (appended): the types of calls' ports (Calendar books through `calls.scheduler`;
// the company presence reads `calls.in-call`). Its wire, browser client, devices, call tab and
// waiting rule are published files too (./calls/*), read by the core's ring layer and voice.
export type { CallsBooking, CallsInCall, CallsInCallWatcher, CallsRefusalCode, CallsScheduler } from './calls/ports'
// ── co-workers on the SDK, step 2 (appended): the full co-worker shapes and port types, the run and
// event closed sets, the refusal class (matched by name across bundles) and the model family.
export {
  COWORKER_EVENT_KINDS,
  COWORKER_EVENT_OUTCOMES,
  COWORKER_EVENT_ROUTE_OUTCOMES,
  COWORKER_RUN_STATUSES,
  COWORKER_STOP_REASONS,
  COWORKER_TRIGGER_KINDS,
  type AccountableHuman,
  type CoworkerEventKind,
  type CoworkerEventOutcome,
  type CoworkerEventRouteOutcome,
  type CoworkerMemberRole,
  type CoworkerNotice,
  type CoworkerRunEntry,
  type CoworkerRunStatus,
  type CoworkerStopReason,
  type CoworkersDirectoryPort,
  type CoworkersNoticesPort,
  type CoworkersTasksPort,
  type CoworkerTaskEvent,
  type CoworkerTriggerKind,
  type CoworkerUserKind,
  type CoworkerView,
  type EventSubscriptionsView,
  type OrgChartEntry,
} from './coworkers/ports'
export { CoworkerError, isCoworkerError, type CoworkerErrorCode } from './coworkers/errors'
export { chatModelOption, EIGENINFERENCE_LABEL, modelFamily, modelName, shownModel, type ChatModelOption } from './coworkers/model-family'
// ── drive step 2 (appended): Drive publishes its port types (`drive.files`; `drive.side-files`' are drive-source.ts's) and
// the Drive rail's sections (the core's Drive layout reads them, never Drive's code).
export type { DriveActor, DriveErrorCode, DriveFilesPort, DriveGrantEntry, DriveItemSummary, DriveSourceRootView } from './drive/ports'
export { GITHUB_PAGE, GITHUB_SOURCE, driveSection, githubButtonLabel, sourceSection, type DriveSection, type SourceSection } from './drive/sections'
