import { useState } from 'react'
import { ArrowUpRight, CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { ClassMark } from '../classes/ClassMark'
import { useClasses } from '../classes/useClasses'
import { localDay, type Entry } from '../planner/repository'
import type { Planner } from '../planner/usePlanner'
import { button } from '../planner/Editor'
import { weekDays } from './dashboardData'

const range = new Intl.DateTimeFormat('en', { month: 'long', day: 'numeric', year: 'numeric' })
const weekday = new Intl.DateTimeFormat('en', { weekday: 'short' })
const due = new Intl.DateTimeFormat('en', { month: 'long', day: 'numeric' })

export function ScheduleItem({ item, planner, weekly = false }: {
  item: Entry, planner: Planner, weekly?: boolean
}) {
  const { courses } = useClasses()
  const task = item.kind === 'assignment' ? item : undefined
  const course = courses.find(c => c.id === task?.classId)
  const complete = task?.status === 'Completed'
  const date = new Date(item.date + 'T12:00')
  const stamp = date.getFullYear() === planner.now.getFullYear() ? due.format(date) : range.format(date)
  const time = item.kind === 'event' ? (item.time || 'All day') + (item.end ? '–' + item.end : '') : item.time
  const label = task ? (course?.name ?? 'Missing class') : 'Event'

  return (
    <button type="button" onClick={() => planner.open({ kind: item.kind, original: item })}
      className={'flex w-full min-w-0 cursor-pointer items-center gap-2 rounded-sm px-2 py-2.5 text-left hover:bg-hover ' +
        (weekly ? 'bg-surface lg:items-start lg:gap-1 lg:px-1 lg:py-2' : '')}>
      {course ? <ClassMark course={course} small={weekly} /> : <CalendarDays size={18} aria-hidden className="shrink-0 text-accent" />}
      <span className="min-w-0 wrap-anywhere">
        <span className={'block text-item ' + (complete ? 'text-muted line-through' : '')}>{item.title}</span>
        <span className="block text-secondary text-muted">
          {weekly ? <span className="sr-only">{label} </span> : label + ' · '}
          {[task?.type, time, complete && 'Completed'].filter(Boolean).join(' · ')}
        </span>
      </span>
      {!weekly && <time dateTime={item.date} className="ml-auto shrink-0 text-secondary text-muted">{stamp}</time>}
    </button>
  )
}

export function WeeklyOverview({ planner }: { planner: Planner }) {
  const [offset, setOffset] = useState(0)
  const days = weekDays(planner.entries, planner.now, offset)
  const today = localDay(planner.now)
  const empty = days.every(day => !day.items.length)
  const focus = days.find(day => day.items.length)?.key
  return (
    <section aria-label="Weekly overview" className="mt-6">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <h2 aria-live="polite" className="w-full text-section sm:mr-2 sm:w-auto">
          {range.formatRange(days[0]!.date, days[6]!.date)}
        </h2>
        <button className={button} aria-label="Previous week" onClick={() => setOffset(n => n - 1)}><ChevronLeft size={16} /></button>
        <button className={button} onClick={() => setOffset(0)}>Today</button>
        <button className={button} aria-label="Next week" onClick={() => setOffset(n => n + 1)}><ChevronRight size={16} /></button>
        <Link className="ml-auto inline-flex min-h-11 items-center gap-1 text-item text-accent hover:underline"
          to={'/calendar?week=' + (offset === 0 ? today : focus ?? days[0]!.key)}>
          Full calendar <ArrowUpRight size={15} aria-hidden />
        </Link>
      </div>
      <div className="rounded-lg border border-divider">
        <div className="grid divide-y divide-divider lg:grid-cols-7 lg:divide-x lg:divide-y-0">
          {days.map(({ date, key, items }) => (
            <div key={key} className={'flex min-w-0 items-start gap-2 p-2 lg:block ' +
              (key === today ? 'bg-selected ' : '') + (!empty ? 'lg:min-h-44' : '')}>
              <h3 className="w-20 shrink-0 lg:w-full">
                <time dateTime={key} aria-current={key === today ? 'date' : undefined}
                  className="flex items-center justify-between gap-1 px-1 text-secondary font-medium text-muted">
                  {weekday.format(date)}
                  <span className={'grid size-8 place-items-center rounded-md text-section tabular-nums ' +
                    (key === today ? 'bg-accent text-workspace' : 'text-ink')}>{date.getDate()}</span>
                </time>
              </h3>
              <div className="min-w-0 flex-1 space-y-1 lg:mt-2">
                {items.map(item => <ScheduleItem key={item.id} item={item} planner={planner} weekly />)}
              </div>
            </div>
          ))}
        </div>
        {empty && !planner.notice && <p className="border-t border-divider px-4 py-7 text-center text-muted">No deadlines or events this week.</p>}
      </div>
    </section>
  )
}
