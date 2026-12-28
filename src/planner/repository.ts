export const types = ['Homework', 'Quiz', 'Test', 'Exam', 'Project', 'Reading', 'Other'] as const
export const priorities = ['High', 'Medium', 'Low'] as const
export const statuses = ['Not started', 'In progress', 'Completed'] as const

interface Details {
  title: string
  description: string
  date: string
  time: string
}

export interface Assignment extends Details {
  kind: 'assignment'
  classId: string
  type: typeof types[number]
  priority: typeof priorities[number]
  status: typeof statuses[number]
  minutes: number | null
}

interface CalendarEvent extends Details {
  kind: 'event'
  end: string
}

export type Draft = Assignment | CalendarEvent
export type Entry = Draft & { id: string, createdAt: string, updatedAt: string }
export type Task = Extract<Entry, Assignment>

export function localDay(date: Date) {
  return [String(date.getFullYear()).padStart(4, '0'), String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')].join('-')
}

export function validDate(day: string) {
  return typeof day === 'string' && /^\d{4}-\d\d-\d\d$/.test(day) && day >= '0001-01-01'
    && localDay(new Date(day + 'T12:00')) === day
}

function validTime(value: string) {
  return value === '' || (typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value))
}

export function validate(item: Draft) {
  if (typeof item.title !== 'string' || !item.title.trim()) return 'Enter a title.'
  if (typeof item.description !== 'string' || !validDate(item.date) || !validTime(item.time)) {
    return 'Enter a valid date and time.'
  }
  if (item.kind === 'event') {
    if (!validTime(item.end) || (item.end && (!item.time || item.end <= item.time))) {
      return 'Provide a start time and a later end time on the same day.'
    }
  } else {
    if (item.kind !== 'assignment' || !types.includes(item.type) || !statuses.includes(item.status)
      || !priorities.includes(item.priority)) return 'Check the assignment details.'
    if (typeof item.classId !== 'string' || !item.classId.trim()) return 'Select a class.'
    if (item.minutes !== null && (!Number.isSafeInteger(item.minutes) || item.minutes < 1)) {
      return 'Enter a positive whole number of minutes.'
    }
  }
  return ''
}

// Date-only deadlines remain upcoming through the entire local day.
export function category(task: Assignment, now: Date) {
  if (task.status === 'Completed') return 'Completed'
  const today = localDay(now)
  const clock = now.toTimeString().slice(0, 5)
  return task.date < today || (task.date === today && task.time && task.time < clock)
    ? 'Overdue' : 'Upcoming'
}

export function byDeadline(a: Entry, b: Entry) {
  const key = (item: Entry) => item.date + (item.time || (item.kind === 'assignment' ? '24:00' : ''))
  return key(a).localeCompare(key(b))
}

export interface PlannerRepository {
  list(): Promise<Entry[]>
  save(draft: Draft, original?: Entry): Promise<Entry[]>
  remove(original: Entry): Promise<Entry[]>
}

const key = 'grove.planner.v1'

function read(): Entry[] {
  const raw = localStorage.getItem(key)
  if (raw === null) return []
  const rows = JSON.parse(raw)
  const ids = new Set<string>()
  if (!Array.isArray(rows)) throw new Error('Invalid collection')
  for (const row of rows) {
    if (!row || typeof row.id !== 'string' || !row.id || ids.has(row.id) || validate(row)
      || ![row.createdAt, row.updatedAt].every(v => typeof v === 'string' && Number.isFinite(Date.parse(v)))) {
      throw new Error('Invalid planner record')
    }
    ids.add(row.id)
  }
  return rows
}

function write(rows: Entry[]) {
  localStorage.setItem(key, JSON.stringify(rows))
  return rows
}

function checkVersion(rows: Entry[], original: Entry) {
  if (!rows.some(row => row.id === original.id && row.updatedAt === original.updatedAt && row.kind === original.kind)) {
    throw new Error('Stale record')
  }
}

export const plannerRepository: PlannerRepository = {
  async list() { return read() },
  async save(draft, original) {
    const rows = read()
    if (validate(draft) || (original && original.kind !== draft.kind)) throw new Error('Invalid entry')
    if (original) checkVersion(rows, original)
    const now = new Date().toISOString()
    const entry = { ...draft, id: original?.id ?? crypto.randomUUID(),
      createdAt: original?.createdAt ?? now, updatedAt: now }
    return write([...rows.filter(row => row.id !== entry.id), entry])
  },
  async remove(original) {
    const rows = read()
    checkVersion(rows, original)
    return write(rows.filter(row => row.id !== original.id))
  },
}
