import { category, localDay, type Entry, type Task } from '../planner/repository.ts'
import { monday, shift } from '../planner/week.ts'

export function weekDays(entries: Entry[], now: Date, offset: number) {
  const start = shift(monday(now), offset * 7)
  return Array.from({ length: 7 }, (_, index) => {
    const date = shift(start, index)
    const key = localDay(date)
    return { date, key, items: entries.filter(item => item.date === key) }
  })
}

export function dashboardData(entries: Entry[], now: Date) {
  const upcoming: Task[] = []
  const exams: Task[] = []
  const overdue: Task[] = []
  const events: Entry[] = []
  const today = localDay(now)
  for (const entry of entries) {
    if (entry.kind === 'event') {
      if (entry.date === today) events.push(entry)
      continue
    }
    const state = category(entry, now)
    if (state === 'Completed') continue
    if (state === 'Overdue') overdue.push(entry)
    else if (entry.type === 'Test' || entry.type === 'Exam') exams.push(entry)
    else upcoming.push(entry)
  }
  return { upcoming, exams, overdue, events, upcomingCount: upcoming.length + exams.length }
}
