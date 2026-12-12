# ee-mod-module-hub

The `module-hub` module of [eigenEnterprise](https://github.com/hikaru90/eigen-enterprise), in its own
repo. It reaches the core only through the vendored SDK (`vendor/eigen-sdk/`, pinned to a `coreApi`
version) and ships as a signed bundle that the core pins in its `modules.lock.json` and loads in
process. Apache-2.0.

## Layout

| Path | What |
|---|---|
| `release.json` | `id`, `version` (semver), `coreApi` (range), `mounts`, optional `ports`: what the build reads |
| `official.ts` | `{ manifest, tools(ctx), ports?, start?, stop? }` (the core's `contracts/official-module.ts`) |
| `routes/`, `embeds/`, `migrations/` | pages and endpoints, embeds, the module's own schema (the core's `scripts/module-build/README.md`) |
| `*.spec.ts` | unit tests (vitest), against the vendored test kernel (`eigen-sdk/official/test-kernel`) |
| `*.pg.spec.ts` | tests against a real Postgres; they run when `DATABASE_URL` is set and skip without it |
| `vendor/eigen-sdk/` | the SDK, copied from the core; `.sdk-version` = `coreApi`, `.sdk-commit` = the core commit it came from |
| `vendor/eigen-sdk/official/ui/core/` | the core sources the UI kit reaches, copied by the core's `sdk-vendor.mjs` with `$lib` rewritten; `manifest.json` lists each with its sha256, the generated paraglide files, the island-shim map and the npm packages they need |
| `scripts/check-imports.mjs` | only the SDK, own files and npm packages declared in `package.json` may be imported |

## Run the gate

```sh
npm ci
npx playwright install chromium   # once: component tests run in a real browser
npm run gate                      # check:imports + check:types (svelte-check) + test; no core checkout needed
```

`npm run gate` is what the `gate` workflow runs on every push to `main` and every pull request.

Tests: `*.spec.ts` run in node (`unit`), `*.svelte.spec.ts` render real Svelte in Chromium
(`components`, vitest-browser-svelte). The UI kit (`eigen-sdk/official/ui`) works in both: its core
components come vendored, and the island shims (`$app/forms`, `$app/state`, …) resolve to their vendored
implementations (tsconfig `paths`, the vitest alias from the kit's `manifest.json`), as the module build
maps them. A test that needs an island host sets one or `vi.mock`s the shim.

The Postgres specs (`*.pg.spec.ts`) need a database: the core's test Postgres (`npm run db:up` in an
eigen-enterprise checkout, migrated with `npm run db:migrate`) is the one they are written against.

```sh
DATABASE_URL=postgres://eigen:eigen@localhost:5433/eigen npm run gate
```

Allowed imports: `./…` inside this repo, the SDK as `eigen-sdk/…` (`eigen-sdk/official`,
`eigen-sdk/official/test-kernel`; tsconfig paths, the vitest alias and the release build resolve it to
`vendor/eigen-sdk/`; never a relative path into `vendor/`), `node:*`, packages in `package.json`, and
the island shims the module build provides (the SDK's `island-shims.json`). Never `$lib/*`, never
another module: use its port or embed. npm packages must be ones the core also ships, at the core's
range: the bundle resolves them from the core at runtime.

There is no dev server. To see the module running, release it and let the core pin it (below).

## Release

The tag is the release, and its version is `release.json`'s `version`.

1. Bump `version` in `release.json`, commit, push, and let the `gate` workflow pass.
2. `git tag v<version> && git push origin v<version>` (the tag must equal `v` + `release.json` `version`).
3. `.github/workflows/release.yml` runs the gate, checks out the core at `.sdk-commit`, builds the
   bundle with the core's own `scripts/module-release.sh` (the same build and reproducible pack the
   core uses), signs `SHA256SUMS` with the release key (`EE_RELEASE_SIGNING_KEY`), verifies the
   signature against the key the core's `ee/install.sh` embeds, and publishes `module-hub-<version>.tar.gz`,
   `SHA256SUMS` and `SHA256SUMS.sig` as a GitHub release of this repo (never marked "latest").
4. The release notes carry this version's `modules.lock.json` line. The core ships it once that line
   is in the core's `modules.lock.json`; until then boxes keep the version the core pins.

Repo secret: `EE_RELEASE_SIGNING_KEY` (the release key, never logged). The core repo is public, so the
build checks it out without a token.

## Re-vendor the SDK

From an eigen-enterprise checkout at the core version you target:

```sh
node scripts/sdk-vendor.mjs /path/to/ee-mod-module-hub
```

It replaces `vendor/eigen-sdk/` and rewrites `.sdk-version` and `.sdk-commit`. It also copies the core
sources the UI kit re-exports (and their imports) under `official/ui/core/`, compiles the few core
messages they use, and fails, naming the import, if the kit would reach server code or more than a
bounded set of files. The packages in that `manifest.json` must be in `package.json` at the core's
range. Run the gate, commit the result, and raise `coreApi` in `release.json` when the module starts
using something newer. The release build uses the core at the new `.sdk-commit`.
