// Published by the drive module (plan/phase-module-repos.md): its shell contribution — routes, icon,
// blurb and events (contracts/sdk/official/shell.ts). Imports nothing; the SDK carries a byte copy in
// contracts/sdk/official/published/drive/ (published.spec), and the core reads it from there.
export const shell = {
  module: 'drive',
  routes: {
    page: '/drive',
    api: [
      '/api/drive'
    ]
  },
  icon: 'hard-drive',
  blurb: 'Folders and files for the whole company: upload, share with people, preview documents and tables.',
  events: {}
} as const
