import { describe, expect, it } from 'vitest'
import { applyVoteChange, emptyCounts, indexCounts, isGive, swipeDirection } from '@/lib/votes'

describe('vote helpers', () => {
  it('indexes counts by item id', () => {
    const map = indexCounts([
      { item_id: 'a', keep_count: 1, let_go_count: 2, want_count: 3 },
      { item_id: 'b', keep_count: 0, let_go_count: 0, want_count: 1 },
    ])
    expect(map.get('a')?.let_go_count).toBe(2)
    expect(map.get('b')?.want_count).toBe(1)
    expect(map.get('c')).toBeUndefined()
  })

  it('moves a single vote between types without going negative', () => {
    const start = { ...emptyCounts('x'), keep_count: 1 }
    const changed = applyVoteChange(start, 'keep', 'want')
    expect(changed).toEqual({ item_id: 'x', keep_count: 0, let_go_count: 0, want_count: 1 })
    const removed = applyVoteChange(changed, 'want', null)
    expect(removed.want_count).toBe(0)
    const underflow = applyVoteChange(emptyCounts('x'), 'let_go', null)
    expect(underflow.let_go_count).toBe(0)
  })

  it('adds a first vote', () => {
    expect(applyVoteChange(emptyCounts('x'), null, 'let_go').let_go_count).toBe(1)
  })
})

describe('swipe direction', () => {
  it('keeps on the right and gives away on the left', () => {
    expect(swipeDirection(120, 0, false)).toBe('keep')
    expect(swipeDirection(-120, 10, false)).toBe('let_go')
    expect(swipeDirection(20, -20, false)).toBeNull()
  })

  it('has no upward swipe outside fast mode', () => {
    expect(swipeDirection(0, -200, false)).toBeNull()
    expect(swipeDirection(60, -200, false)).toBe('keep')
  })

  it('gives away and wants the item on an upward swipe in fast mode', () => {
    expect(swipeDirection(0, -200, true)).toBe('want')
    expect(swipeDirection(30, -120, true)).toBe('want')
    expect(swipeDirection(-150, -60, true)).toBe('let_go')
    expect(swipeDirection(150, -60, true)).toBe('keep')
  })

  it('counts both answers to the second question as giving away', () => {
    expect(isGive('let_go')).toBe(true)
    expect(isGive('want')).toBe(true)
    expect(isGive('keep')).toBe(false)
    expect(isGive(null)).toBe(false)
  })
})

describe('vote cooldown', () => {
  it('blocks a change of mind for a few seconds, then frees it', async () => {
    const { voteCooldownRemaining, VOTE_COOLDOWN_MS } = await import('@/lib/votes')
    expect(voteCooldownRemaining(undefined, 1000)).toBe(0)
    expect(voteCooldownRemaining(1000, 1000)).toBe(VOTE_COOLDOWN_MS)
    expect(voteCooldownRemaining(1000, 1000 + VOTE_COOLDOWN_MS)).toBe(0)
    expect(voteCooldownRemaining(1000, 1000 + VOTE_COOLDOWN_MS + 1)).toBe(0)
  })
})
