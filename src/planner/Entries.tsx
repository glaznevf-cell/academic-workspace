import { ClassMark } from '../classes/ClassMark'
import { useClasses } from '../classes/useClasses'
import { button } from './Editor'
import type { Entry } from './repository'
import type { Planner } from './usePlanner'

export function EntryLink({ entry, planner, compact = false }: { entry: Entry, planner: Planner, compact?: boolean }) {
  const { courses } = useClasses()
  const task = entry.kind === 'assignment' ? entry : undefined
  const course = courses.find(c => c.id === task?.classId)
  const label = course ? course.name + (course.archived ? ' (archived)' : '') : 'Missing class'
  const time = entry.kind === 'event' ? (entry.time || 'All day') + (entry.end ? '–' + entry.end : '') : entry.time
  const meta = task ? [label, task.type, task.priority + ' priority', task.status, task.minutes && task.minutes + ' min'] : ['Event']
  return (
    <button className="block w-full min-w-0 cursor-pointer rounded-sm px-1 py-2 text-left wrap-anywhere hover:bg-hover"
      onClick={() => planner.open({ kind: entry.kind, original: entry })}>
      <span className={compact ? 'text-secondary' : 'text-item'}>
        {course ? <span className="mr-1.5"><ClassMark course={course} small /></span>
          : <span aria-hidden className="mr-1.5 inline-block size-2.5 rounded-sm bg-accent" />}
        {compact && time && time + ' '}
        <span className={task?.status === 'Completed' ? 'line-through' : ''}>{entry.title}</span>
      </span>
      <span className={compact ? 'sr-only' : 'block text-secondary text-muted'}>
        {[entry.date, time, ...meta].filter(Boolean).join(' · ')}
      </span>
    </button>
  )
}

export function Entries({ items, planner, empty, controls = false }: {
  items: Entry[], planner: Planner, empty: string, controls?: boolean
}) {
  if (planner.notice) return null
  if (!items.length) return <p className="py-4 text-muted">{empty}</p>
  return <ul className="divide-y divide-divider">
    {items.map(entry => (
      <li key={entry.id} className="flex items-center gap-2 py-1">
        <EntryLink entry={entry} planner={planner} />
        {controls && entry.kind === 'assignment' &&
          <button className={button} onClick={() => planner.commit({
            ...entry, status: entry.status === 'Completed' ? 'Not started' : 'Completed',
          }, entry)}>{entry.status === 'Completed' ? 'Reopen' : 'Complete'}</button>}
      </li>
    ))}
  </ul>
}
