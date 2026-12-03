import { describe, expect, it } from 'vitest'
import raw from './data/sample-usage.json'
import type { Dataset } from './usage'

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
