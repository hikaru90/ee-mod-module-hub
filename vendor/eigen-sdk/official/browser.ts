import { constants } from 'node:fs'
import { access } from 'node:fs/promises'

/**
 * The server's headless browser (chrome-headless-shell), an SDK pure helper (brand on the SDK,
 * 2026-12-11): shared by every feature that renders or captures with it — Brand's site capture and
 * material export, the core's sheet PDF export, Drive's artifact PDF export. The core reads it through
 * src/lib/server/browser/{executable,errors}.ts, which re-export this file (one source, like
 * hostname.ts). Its own entry, `eigen-sdk/official/browser`, because it loads node:fs (server only;
 * the barrel is also read by module pages). Moved verbatim from those two core files.
 */

// The message and the error are pure (a module page shows the message): browser-errors.ts, in the barrel.
import { BROWSER_UNAVAILABLE_MESSAGE, BrowserUnavailableError } from './browser-errors'
export { BROWSER_UNAVAILABLE_MESSAGE, BrowserUnavailableError }

/** Where the headless browser lives and whether it can run (injectable for tests). */
export type BrowserProbe = {
  /**
   * The chrome-headless-shell the server installed: ee sets EE_CAP_CHROMIUM for a
   * workload whose ee.json declares the chromium capability (ee/src/capabilities.ts).
   * Null on an install without it. A local run sets it in .env to use its own browser.
   */
  executablePath(): string | null
  isExecutable(path: string): Promise<boolean>
}

export const defaultBrowserProbe: BrowserProbe = {
  executablePath: () => process.env.EE_CAP_CHROMIUM || null,
  isExecutable: (path) =>
    access(path, constants.X_OK).then(
      () => true,
      () => false,
    ),
}

/** The browser executable to launch, or BrowserUnavailableError when it isn't installed. */
export async function requireBrowserExecutable(
  probe: BrowserProbe = defaultBrowserProbe,
): Promise<string> {
  const executablePath = probe.executablePath()
  if (executablePath === null || !(await probe.isExecutable(executablePath))) {
    throw new BrowserUnavailableError(executablePath)
  }
  return executablePath
}
