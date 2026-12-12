// The module's tests run with no core checkout: no `$lib` alias exists here, so a test that still
// reaches the core fails to resolve instead of passing against a stale copy. Core behaviour comes from
// the vendored test kernel (eigen-sdk/official/test-kernel).
// `eigen-sdk/*` is the SDK's one specifier: vendor/eigen-sdk/ here (tsconfig.json paths say the same),
// contracts/sdk/ in the core.
// The island shims (`$app/*`, `$env/dynamic/public`) resolve to their implementations vendored with the
// UI kit (vendor/eigen-sdk/official/ui/core/manifest.json `shims`), as the module build maps them.
// Two projects: `unit` (`*.spec.ts`, node) and `components` (`*.svelte.spec.ts`, real Svelte in Chromium
// via vitest-browser-svelte; `npx playwright install chromium` once; vitest.components-setup.ts gives each test
// the island props hydrate would, eigen-sdk/official/ui/island-test).
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig } from 'vitest/config'

const sdk = path.join(import.meta.dirname, 'vendor/eigen-sdk')
const manifestFile = path.join(sdk, 'official/ui/core/manifest.json')
let manifest: { shims: Record<string, string> }
try {
  manifest = JSON.parse(readFileSync(manifestFile, 'utf8'))
} catch (err) {
  throw new Error(`${manifestFile} is unreadable (${err instanceof Error ? err.message : err}); vendor the SDK: node scripts/sdk-vendor.mjs <this repo> from an eigen-enterprise checkout`, { cause: err })
}
const shims = Object.entries(manifest.shims).map(([find, file]) => ({ find, replacement: path.join(sdk, file) }))
const exclude = ['node_modules/**', 'vendor/**', 'dist/**', '.core/**']

export default defineConfig({
  plugins: [
    svelte({
      // `*.svelte.spec.ts` matches the `.svelte.` module infix; it is a test, not a Svelte module.
      experimental: { compileModule: { exclude: ['**/*.svelte.spec.ts', '**/*.svelte.test.ts'] } },
    }),
  ],
  resolve: {
    alias: [{ find: /^eigen-sdk(?=\/|$)/, replacement: sdk }, ...shims],
  },
  test: {
    projects: [
      {
        extends: true,
        test: { name: 'unit', include: ['**/*.spec.ts'], exclude: [...exclude, '**/*.svelte.spec.ts'], environment: 'node' },
      },
      {
        extends: true,
        test: {
          name: 'components',
          include: ['**/*.svelte.spec.ts'],
          exclude,
          setupFiles: ['vitest-browser-svelte', './vitest.components-setup.ts'],
          browser: { enabled: true, headless: true, provider: playwright(), instances: [{ browser: 'chromium' }] },
        },
      },
    ],
  },
})
