import { useClasses } from '../classes/useClasses'
import { ClassName } from '../classes/ClassName'
import { Entries } from '../planner/Entries'
import { PlannerFeedback } from '../planner/Editor'
import { usePlanner } from '../planner/usePlanner'
import { category, localDay } from '../planner/repository'
import { Link } from 'react-router'
import { sections } from '../app/sections'


export function Dashboard() {
  const { active, status } = useClasses()
  const planner = usePlanner()
  const upcoming = planner.tasks.filter(t => category(t, planner.now) === 'Upcoming')
  const groups = [
    { title: 'Upcoming assignments', items: upcoming, empty: 'No upcoming assignments.' },
    { title: 'Overdue assignments', items: planner.tasks.filter(t => category(t, planner.now) === 'Overdue'), empty: 'Nothing overdue.' },
    { title: 'Upcoming tests and exams', items: upcoming.filter(t => t.type === 'Test' || t.type === 'Exam'), empty: 'No tests or exams scheduled.' },
    { title: 'Today’s events', items: planner.entries.filter(e => e.kind === 'event' && e.date === localDay(planner.now)), empty: 'No events today.' },
  ]
  return (
    <>
      <title>Dashboard | Grove</title>
      <h1 className="text-page">Dashboard</h1>
      <PlannerFeedback planner={planner} />
      <div className="mt-7 grid gap-x-8 gap-y-6 lg:grid-cols-2">
        {groups.map(group => (
          <section key={group.title} aria-label={group.title}>
            <h2 className="border-b border-divider pb-2 text-section">{group.title}</h2>
            <Entries planner={planner} items={group.items} empty={group.empty} />
          </section>
        ))}
      </div>
      <section className="mt-8" aria-label="Active classes">
        <div className="flex items-center justify-between">
          <h2 className="text-section">Active classes</h2>
          <Link className="py-3 text-accent hover:underline" to="/classes">Manage classes</Link>
        </div>
        {status || !active.length ? (
          <p className="text-muted">{status || 'No active classes yet.'}</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {active.map(course => (
              <Link key={course.id} to={`/classes/${course.id}`}
                className="rounded-md border border-divider bg-surface p-3 hover:border-accent">
                <ClassName course={course} />
                <p className="mt-1 pl-9 text-secondary wrap-anywhere text-muted">{course.semester}</p>
              </Link>
            ))}
          </div>
        )}
      </section>
      <nav aria-label="Quick access" className="mt-8 flex flex-wrap gap-x-5 border-t border-divider">
        {sections.map(({ name, path }) => (
          <Link key={path} to={path} className="py-3 text-accent hover:underline">{name}</Link>
        ))}
      </nav>
    </>
  )
}
