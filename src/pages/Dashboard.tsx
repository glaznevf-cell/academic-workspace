import { BookOpen, CircleAlert, ListChecks } from 'lucide-react'
import { Link } from 'react-router'
import { useClasses } from '../classes/useClasses'
import { ClassName } from '../classes/ClassName'
import { PlannerFeedback } from '../planner/Editor'
import { usePlanner } from '../planner/usePlanner'
import { dashboardData } from './dashboardData'
import { ScheduleItem, WeeklyOverview } from './WeeklyOverview'

export function Dashboard() {
  const { active, status } = useClasses()
  const planner = usePlanner()
  const { upcoming, exams, overdue, events, upcomingCount } = dashboardData(planner.entries, planner.now)
  const groups = [
    { title: 'Upcoming assignments', items: upcoming, empty: 'No other upcoming assignments.' },
    { title: 'Upcoming tests and exams', items: exams, empty: 'No tests or exams scheduled.' },
    { title: 'Overdue assignments', items: overdue, empty: 'Nothing overdue.' },
    { title: 'Today’s events', items: events, empty: 'No events today.' },
  ]
  const summary = [
    { name: 'Upcoming assignments', count: planner.notice ? null : upcomingCount, icon: ListChecks },
    { name: 'Overdue assignments', count: planner.notice ? null : overdue.length, icon: CircleAlert },
    { name: 'Active classes', count: status ? null : active.length, icon: BookOpen },
  ]

  return (
    <>
      <title>Dashboard | Grove</title>
      <h1 className="text-page">Dashboard</h1>
      <PlannerFeedback planner={planner} />
      <WeeklyOverview planner={planner} />
      <dl aria-label="Academic summary" className="my-7 grid grid-cols-3 divide-x divide-divider">
        {summary.map(({ name, count, icon: Icon }) => (
          <div key={name} className="flex flex-col-reverse items-center justify-end gap-1 px-1 text-center sm:flex-row-reverse sm:justify-center sm:gap-3">
            <dt className="text-secondary text-muted">{name}</dt>
            <dd className="flex items-center gap-2 text-page tabular-nums">
              <Icon size={19} strokeWidth={1.75} aria-hidden className="text-accent" />{count ?? '—'}
            </dd>
          </div>
        ))}
      </dl>
      {!planner.notice && <div className="grid gap-x-10 gap-y-6 lg:grid-cols-2">
        {groups.map(group => (
          <section key={group.title} aria-label={group.title} className="min-w-0">
            <h2 className="border-b border-divider pb-2 text-section">{group.title}</h2>
            {group.items.length ? (
              <ul className="divide-y divide-divider">
                {group.items.map(item => (
                  <li key={item.id}><ScheduleItem item={item} planner={planner} /></li>
                ))}
              </ul>
            ) : <p className="py-4 text-muted">{group.empty}</p>}
          </section>
        ))}
      </div>}
      <section className="mt-8" aria-label="Active classes">
        <div className="flex items-center justify-between border-b border-divider">
          <h2 className="text-section">Active classes</h2>
          <Link className="py-3 text-accent hover:underline" to="/classes">Manage classes</Link>
        </div>
        {status || !active.length ? (
          <p className="py-4 text-muted">{status || 'No active classes yet.'}</p>
        ) : (
          <div className="grid gap-x-6 sm:grid-cols-2 xl:grid-cols-3">
            {active.map(course => (
              <Link key={course.id} to={`/classes/${course.id}`}
                className="min-w-0 border-b border-divider p-3 hover:bg-hover">
                <ClassName course={course} />
                <p className="pl-9 text-secondary wrap-anywhere text-muted">{course.semester}</p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  )
}
