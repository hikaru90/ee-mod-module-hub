// Published by the messages module (plan/phase-module-repos.md R5): the wire format of Drive's
// /api/messages/drive-folders and /api/messages/drive-files, which Messages' composer reads (Drive serves
// them, so neither module imports the other). Imports nothing; the SDK carries a byte copy in
// contracts/sdk/official/published/messages/. The core's $lib/messages/composer re-exports it.
/**
 * A Drive folder the composer offers for attachments: the wire format of /api/messages/drive-folders
 * (Drive's endpoint, read by Messages' composer). Core, so neither module imports the other.
 */
export type DriveFolderOption = {
  id: string
  name: string
  pathLabel: string
  href: string
}

/**
 * A Drive file the composer offers to share as a link (Contribute 80e2808a): the wire format of
 * /api/messages/drive-files (Drive's endpoint, read by Messages' composer).
 */
export type DriveFileOption = {
  id: string
  name: string
  mime: string
  pathLabel: string
  href: string
}
