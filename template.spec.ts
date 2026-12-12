// The template's own smoke test: the release.json shape the build accepts. A filled repo keeps it.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

describe('release.json', () => {
  it('names id, version, coreApi and mounts (ports optional), as scripts/module-build/build.mjs requires', () => {
    const release = JSON.parse(readFileSync(new URL('./release.json', import.meta.url), 'utf8'))
    const keys = Object.keys(release).filter((k) => k !== 'ports').sort()
    expect(keys).toEqual(['coreApi', 'id', 'mounts', 'version'])
    expect(release.version).toMatch(/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/)
  })
})
