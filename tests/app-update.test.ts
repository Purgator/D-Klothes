import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

type Options = { onNeedRefresh?: () => void }
const sw = vi.hoisted(() => ({ options: null as Options | null, apply: vi.fn(async () => {}) }))

vi.mock('virtual:pwa-register', () => ({
  registerSW: (options: Options) => {
    sw.options = options
    return sw.apply
  },
}))

async function install() {
  vi.resetModules()
  const mod = await import('@/lib/appUpdate')
  mod.installAppUpdates({ onUpdated: () => {} })
  return mod
}

describe('a new version found at startup', () => {
  beforeEach(() => {
    vi.stubEnv('PROD', true)
    sw.options = null
    sw.apply.mockClear()
    sessionStorage.clear()
  })
  afterEach(() => vi.unstubAllEnvs())

  it('replaces a page nobody has touched yet', async () => {
    const mod = await install()
    sw.options?.onNeedRefresh?.()
    expect(mod.updateReady.value).toBe(true)
    expect(sw.apply).toHaveBeenCalledWith(true)
  })

  it('waits for a quiet moment once the page is in use', async () => {
    const mod = await install()
    window.dispatchEvent(new Event('pointerdown'))
    sw.options?.onNeedRefresh?.()
    expect(mod.updateReady.value).toBe(true)
    expect(sw.apply).not.toHaveBeenCalled()
  })
})
