import { useState } from 'react'
import { useClasses } from '../classes/useClasses'
import { field, PlannerFeedback, primary } from './Editor'
import { Entries } from './Entries'
import { category, priorities, statuses, types } from './repository'
import { usePlanner } from './usePlanner'

export function Assignments() {
  const planner = usePlanner()
  const { courses } = useClasses()
  const [view, setView] = useState('All')
  const [search, setSearch] = useState('')
  const [course, setCourse] = useState('')
  const [sort, setSort] = useState('Due date')
  const [filters, setFilters] = useState({ status: '', type: '', priority: '' })
  const choices = { status: statuses, type: types, priority: priorities }
  const keys = ['status', 'type', 'priority'] as const
  const matches = planner.tasks.filter(t =>
    (view === 'All' || category(t, planner.now) === view) &&
    (!course || t.classId === course) &&
    keys.every(key => !filters[key] || filters[key] === t[key]) &&
    t.title.toLowerCase().includes(search.trim().toLowerCase())
  )
  if (sort === 'Priority') matches.sort((a,b) => priorities.indexOf(a.priority) - priorities.indexOf(b.priority))
  if (sort === 'Creation date') matches.sort((a,b) => b.createdAt.localeCompare(a.createdAt))
  const missing = [...new Set(planner.tasks.map(t => t.classId))].filter(id => !courses.some(c => c.id === id))

  return (
    <>
      <title>Assignments | Grove</title>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-page">Assignments</h1>
        {!planner.notice && <button className={primary} onClick={() => planner.open({ kind: 'assignment' })}>Add assignment</button>}
      </div>
      <PlannerFeedback planner={planner} />
      <div className="my-5 flex flex-wrap gap-3 border-b border-divider">
        {['All', 'Upcoming', 'Overdue', 'Completed'].map(x => (
          <button key={x} className="min-h-11 cursor-pointer border-b-2 border-transparent text-item text-muted hover:text-ink aria-pressed:border-accent aria-pressed:text-accent"
            aria-pressed={view === x} onClick={() => setView(x)}>{x}</button>
        ))}
      </div>
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6 [&>label]:min-w-0">
        <label>Search<input className={field} type="search" placeholder="Title" value={search} onChange={e => setSearch(e.target.value)} /></label>
        <label>Class<select className={field} value={course} onChange={e => setCourse(e.target.value)}>
          <option value="">All classes</option>
          {courses.map(c => <option key={c.id} value={c.id}>{c.name} · {c.semester}{c.archived && ' (archived)'}</option>)}
          {missing.map((id,i) => <option key={id} value={id}>Missing class {i+1}</option>)}
        </select></label>
        {keys.map(key => <label key={key}>{key[0]?.toUpperCase() + key.slice(1)}
          <select className={field} value={filters[key]} onChange={e => setFilters({ ...filters, [key]: e.target.value })}>
            <option value="">All</option>
            {choices[key].map(value => <option key={value}>{value}</option>)}
          </select>
        </label>)}
        <label>Sort by<select className={field} value={sort} onChange={e => setSort(e.target.value)}>
          <option>Due date</option><option>Priority</option><option>Creation date</option>
        </select></label>
      </div>
      <Entries planner={planner} items={matches} controls empty={planner.tasks.length ? 'No assignments match this view and filters.' : 'No assignments yet. Add an assignment to schedule a deadline.'} />
    </>
  )
}

export function ClassAssignments({ classId }: { classId: string }) {
  const planner = usePlanner()
  return (
    <section className="border-b border-divider py-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-section">Assignments</h2>
        {!planner.notice && <button className={primary} onClick={() => planner.open({ kind: 'assignment', classId })}>Add assignment</button>}
      </div>
      <PlannerFeedback planner={planner} />
      <Entries planner={planner} items={planner.tasks.filter(t => t.classId === classId)} controls empty="No assignments for this class." />
    </section>
  )
}
