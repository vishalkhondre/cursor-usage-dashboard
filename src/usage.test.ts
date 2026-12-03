import { describe, expect, it } from 'vitest'
import raw from './data/sample-usage.json'
import { formatRange, summarize, type Dataset } from './usage'

const data: Dataset = raw
const near = (a: number, b: number) => Math.abs(a - b) < 0.01

function totalsByUser() {
  const byUser = new Map<number, { requests: number; cents: number }>()
  for (const r of data.records) {
    const t = byUser.get(r.userId) ?? { requests: 0, cents: 0 }
    t.requests += r.requests
    t.cents += r.chargedCents
    byUser.set(r.userId, t)
  }
  return byUser
}

describe('sample dataset invariants', () => {
  it('has 12 unique people and records only for known people', () => {
    const ids = new Set(data.people.map((p) => p.userId))
    expect(data.people).toHaveLength(12)
    expect(ids.size).toBe(12)
    expect(data.records.every((r) => ids.has(r.userId))).toBe(true)
  })

  it('has one record per person per day for 2026-11-01 to 2026-11-30', () => {
    const days = Array.from({ length: 30 }, (_, i) => `2026-11-${String(i + 1).padStart(2, '0')}`)
    const keys = new Set(data.records.map((r) => `${r.userId}|${r.day}`))
    expect(data.records).toHaveLength(360)
    expect(keys.size).toBe(360)
    for (const p of data.people) for (const d of days) expect(keys.has(`${p.userId}|${d}`)).toBe(true)
    expect(data.records.every((r) => /^\d{4}-\d{2}-\d{2}$/.test(r.day))).toBe(true)
  })

  it('has model breakdowns that sum to each record, with non-negative numbers', () => {
    for (const r of data.records) {
      expect(near(r.models.reduce((s, m) => s + m.requests, 0), r.requests)).toBe(true)
      expect(near(r.models.reduce((s, m) => s + m.chargedCents, 0), r.chargedCents)).toBe(true)
      expect(Number.isInteger(r.requests) && r.requests >= 0 && r.chargedCents >= 0).toBe(true)
      for (const m of r.models) expect(Number.isInteger(m.requests) && m.requests >= 0 && m.chargedCents >= 0).toBe(true)
      if (r.requests === 0 && r.chargedCents === 0) expect(r.models).toEqual([])
    }
  })

  it('has exactly 2 people with no requests, one of whom was charged on some day', () => {
    const totals = [...totalsByUser()]
    const inactive = totals.filter(([, t]) => t.requests === 0)
    expect(inactive).toHaveLength(2)
    expect(totals.filter(([, t]) => t.requests > 0)).toHaveLength(10)
    expect(inactive.some(([, t]) => t.cents > 0)).toBe(true)
  })

  it('contains no email addresses and only fictional names', () => {
    expect(JSON.stringify(data)).not.toContain('@')
    expect(data.people.every((p) => p.name.startsWith('Sample user'))).toBe(true)
  })
})

const rec = (userId: number, day: string, requests: number, chargedCents = 0) => ({
  userId,
  day,
  requests,
  chargedCents,
  models: [],
})

describe('summarize', () => {
  it('gives 10 active users and the November range for the bundled dataset', () => {
    const result = summarize(data)
    // Expected value derived from the generator's fixed inactive pair, not from summarize.
    const expected = data.people.filter((p) => ![1004, 1009].includes(p.userId)).length
    expect(result).toEqual({ status: 'ok', activeUsers: expected, rangeLabel: '1 Nov 2026 \u2013 30 Nov 2026' })
    expect(expected).toBe(10)
    expect('rangeLabel' in result && result.rangeLabel.charCodeAt(11)).toBe(0x2013)
  })

  it('counts by requests only, and each person once', () => {
    const dataset: Dataset = {
      people: [],
      records: [
        rec(1, '2026-11-01', 0, 500), // spend only: not active
        rec(2, '2026-11-01', 3),
        rec(2, '2026-11-02', 0), // mixed days: once
        rec(3, '2026-11-01', 1),
        rec(3, '2026-11-02', 4), // every day: once
      ],
    }
    expect(summarize(dataset)).toMatchObject({ status: 'ok', activeUsers: 2 })
  })

  it('is empty for no records or a missing records field', () => {
    expect(summarize({ people: [], records: [] })).toEqual({ status: 'empty' })
    expect(summarize({ people: [] } as unknown as Dataset)).toEqual({ status: 'empty' })
  })
})

describe('formatRange', () => {
  it('does not pad the day and works across months and years', () => {
    expect(formatRange('2026-11-01', '2026-11-30')).toBe('1 Nov 2026 \u2013 30 Nov 2026')
    expect(formatRange('2025-12-09', '2026-01-02')).toBe('9 Dec 2025 \u2013 2 Jan 2026')
  })
})
