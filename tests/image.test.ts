import { describe, expect, it } from 'vitest'
import { fitWithin, isAcceptedInput, isHeif, MAX_PHOTO_BYTES, MAX_PHOTO_EDGE, QUALITY_STEPS } from '@/lib/image'

describe('image helpers', () => {
  it('caps the longest edge and keeps the aspect ratio', () => {
    expect(fitWithin(4000, 3000)).toEqual({ width: 1600, height: 1200 })
    expect(fitWithin(3000, 4000)).toEqual({ width: 1200, height: 1600 })
    expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 })
    expect(fitWithin(0, 0)).toEqual({ width: 1, height: 1 })
    expect(MAX_PHOTO_EDGE).toBe(1600)
  })

  it('targets the 2 MiB limit with decreasing quality steps', () => {
    expect(MAX_PHOTO_BYTES).toBe(2 * 1024 * 1024)
    for (let i = 1; i < QUALITY_STEPS.length; i++) expect(QUALITY_STEPS[i]!).toBeLessThan(QUALITY_STEPS[i - 1]!)
  })

  it('accepts common photo formats and falls back on the extension', () => {
    expect(isAcceptedInput(new File([], 'a.jpg', { type: 'image/jpeg' }))).toBe(true)
    expect(isAcceptedInput(new File([], 'a.HEIC', { type: '' }))).toBe(true)
    expect(isAcceptedInput(new File([], 'a.gif', { type: 'image/gif' }))).toBe(false)
    expect(isAcceptedInput(new File([], 'a.pdf', { type: 'application/pdf' }))).toBe(false)
  })

  it('recognises HEIC by its content, whatever the name or type says', () => {
    const header = (brand: string) => new TextEncoder().encode(`\0\0\0\x18ftyp${brand}`)
    expect(isHeif(header('heic'))).toBe(true)
    expect(isHeif(header('mif1'))).toBe(true)
    expect(isHeif(header('avif'))).toBe(false)
    expect(isHeif(header('isom'))).toBe(false)
    expect(isHeif(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe(false)
  })
})
