// Shapes follow specs/001-walking-skeleton/data-model.md.
export type Person = {
  userId: number
  name: string
}

export type ModelUsage = {
  model: string
  requests: number
  chargedCents: number
}

export type DailyUsageRecord = {
  userId: number
  day: string // YYYY-MM-DD, UTC calendar day
  requests: number
  chargedCents: number
  models: ModelUsage[]
}

export type Dataset = {
  people: Person[]
  records: DailyUsageRecord[]
}

export type Summary =
  | { status: 'ok'; activeUsers: number; rangeLabel: string }
  | { status: 'empty' }
