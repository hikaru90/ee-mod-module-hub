// The components project's setup: `$app/*` here are the island shims, which read the props the generated
// client entry's hydrate sets. Every test starts with the SDK's default island props (a spec overrides with
// setIslandTestProps), so no test sees another's page. They are set in beforeEach, never cleared in an
// afterEach: vitest-browser-svelte (the setup file before this one) unmounts the previous test's component
// in its own beforeEach, so clearing earlier would make a still-mounted component read the shims and throw.
import { beforeEach } from 'vitest'
import { setIslandTestProps } from 'eigen-sdk/official/ui/island-test'

beforeEach(() => setIslandTestProps())
