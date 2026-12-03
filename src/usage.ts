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

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// Splits the string instead of using Date, so there is no time-zone shift.
function formatDay(day: string): string {
  const [year, month, date] = day.split('-')
  return `${Number(date)} ${MONTHS[Number(month) - 1]} ${year}`
}

export function formatRange(firstDay: string, lastDay: string): string {
  return `${formatDay(firstDay)} – ${formatDay(lastDay)}`
}

export function summarize(dataset: Dataset): Summary {
  const records = dataset.records
  if (!records || records.length === 0) return { status: 'empty' }
  const days = records.map((r) => r.day).sort()
  const active = new Set(records.filter((r) => r.requests > 0).map((r) => r.userId))
  return { status: 'ok', activeUsers: active.size, rangeLabel: formatRange(days[0], days[days.length - 1]) }
}
