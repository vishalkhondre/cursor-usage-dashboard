import { writeFileSync } from 'node:fs'

// mulberry32: tiny seeded PRNG so the output is identical on every run.
let state = 20261101
function rand() {
  state = (state + 0x6d2b79f5) | 0
  let t = Math.imul(state ^ (state >>> 15), 1 | state)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

const MODELS = ['claude-sonnet-4.5', 'claude-4-sonnet-thinking', 'sample-model-c', 'sample-model-d']
const INACTIVE = [1004, 1009] // never make a request; 1009 has one spend-only day
const SPEND_ONLY = { userId: 1009, day: '2026-11-17', chargedCents: 12.5 }

const people = Array.from({ length: 12 }, (_, i) => ({
  userId: 1001 + i,
  name: `Sample user ${String(i + 1).padStart(2, '0')}`,
}))

const records = []
for (const { userId } of people) {
  for (let d = 1; d <= 30; d++) {
    const day = `2026-11-${String(d).padStart(2, '0')}`
    const weekday = new Date(Date.UTC(2026, 10, d)).getUTCDay()
    const weekend = weekday === 0 || weekday === 6
    const models = []
    if (!INACTIVE.includes(userId)) {
      const active = rand() < (weekend ? 0.15 : 0.85)
      if (active) {
        for (const model of MODELS) {
          if (rand() < 0.5) {
            const requests = 1 + Math.floor(rand() * 20)
            models.push({ model, requests, chargedCents: Math.round(requests * (2 + rand() * 6) * 100) / 100 })
          }
        }
        if (models.length === 0) {
          models.push({ model: MODELS[0], requests: 1, chargedCents: 3 })
        }
      }
    } else if (userId === SPEND_ONLY.userId && day === SPEND_ONLY.day) {
      models.push({ model: MODELS[2], requests: 0, chargedCents: SPEND_ONLY.chargedCents })
    }
    records.push({
      userId,
      day,
      requests: models.reduce((s, m) => s + m.requests, 0),
      chargedCents: Math.round(models.reduce((s, m) => s + m.chargedCents, 0) * 100) / 100,
      models,
    })
  }
}

writeFileSync(new URL('../src/data/sample-usage.json', import.meta.url), JSON.stringify({ people, records }, null, 2) + '\n')
