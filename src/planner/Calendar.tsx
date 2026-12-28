import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { button, PlannerFeedback, primary } from './Editor'
import { Entries, EntryLink } from './Entries'
import { localDay } from './repository'
import { usePlanner } from './usePlanner'

function shift(date: Date, days: number) {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

function monday(date: Date) {
  return shift(date, -((date.getDay() + 6) % 7))
}

const short = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' })
const long = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })

export function Calendar() {
  const planner = usePlanner()
  const [selected, setSelected] = useState(() => localDay(new Date()))
  const [weekly, setWeekly] = useState(false)
  const date = new Date(selected + 'T12:00')
  const first = new Date(date)
  first.setDate(1)
  const start = monday(weekly ? date : first)
  const days = Array.from({ length: weekly ? 7 : 42 }, (_, i) => shift(start, i))
  const heading = weekly ? short.format(start) + ' – ' + short.format(shift(start, 6))
    : date.toLocaleDateString('en', { month: 'long', year: 'numeric' })
  const today = localDay(planner.now)
  function move(step: number) {
    const target = new Date(first)
    target.setMonth(first.getMonth() + step)
    setSelected(localDay(weekly ? shift(date, step * 7) : target))
  }

  return (
    <>
      <title>Calendar | Grove</title>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-page">Calendar</h1>
        {!planner.notice && <button className={primary} onClick={() => planner.open({ kind: 'event', date: selected })}>Add event</button>}
      </div>
      <PlannerFeedback planner={planner} />
      <div className="my-5 flex flex-wrap items-center gap-2">
        <button className={button} onClick={() => setSelected(today)}>Today</button>
        <button className={button} aria-label="Previous period" onClick={() => move(-1)}><ChevronLeft size={16} /></button>
        <button className={button} aria-label="Next period" onClick={() => move(1)}><ChevronRight size={16} /></button>
        <h2 aria-live="polite" className="order-last w-full text-section lg:order-none lg:w-auto">{heading}</h2>
        <select className={button + ' ml-auto bg-workspace'} aria-label="Calendar view" value={weekly ? 'Week' : 'Month'}
          onChange={e => setWeekly(e.target.value === 'Week')}><option>Month</option><option>Week</option></select>
      </div>
      <div className="grid grid-cols-7 border-t border-l border-divider">
        {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(day =>
          <div key={day} className="border-r border-b border-divider bg-sidebar py-2 text-center text-secondary">{day}</div>)}
        {days.map(day => {
          const key = localDay(day)
          const items = planner.entries.filter(e => e.date === key)
          return (
            <div key={key} className={'min-w-0 border-r border-b border-divider lg:p-1 ' +
              (key === selected ? 'bg-selected' : '') + (weekly ? ' lg:min-h-48' : ' lg:min-h-24')}>
              <button aria-label={long.format(day) + ', ' + items.length + ' scheduled'} aria-pressed={selected === key}
                aria-current={key === today ? 'date' : undefined} onClick={() => setSelected(key)}
                className={'min-h-12 w-full cursor-pointer hover:bg-hover aria-[current=date]:font-bold aria-[current=date]:underline aria-pressed:text-accent lg:min-h-8 ' +
                  (!weekly && day.getMonth() !== date.getMonth() ? 'text-muted' : '')}>
                {day.getDate()}
                {items.length > 0 && <span className="block text-meta text-accent lg:hidden">• {items.length}</span>}
              </button>
              <div className="hidden lg:block">
                {items.map(entry => <EntryLink key={entry.id} planner={planner} entry={entry} compact />)}
              </div>
            </div>
          )
        })}
      </div>
      <h2 className="mt-6 border-b border-divider pb-2 text-section">{long.format(date)}</h2>
      <Entries items={planner.entries.filter(e => e.date === selected)} planner={planner} empty="No deadlines or events on this day." />
    </>
  )
}
