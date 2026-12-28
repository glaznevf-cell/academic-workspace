import { ClassAssignments } from '../planner/Assignments'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { ClassActions, field } from './ClassActions'
import { ClassName } from './ClassName'
import { useClasses } from './useClasses'

export function Classes() {
  const { courses, status } = useClasses()
  const [search, setSearch] = useState('')
  const [view, setView] = useState('All')
  const query = search.trim().toLowerCase()
  const filtered = courses.filter(c =>
    (view === 'All' || c.archived === (view === 'Archived')) &&
    [c.name, c.teacher, c.semester, c.description].some(text => text.toLowerCase().includes(query))
  )

  return (
    <>
      <title>Classes | Grove</title>
      <div className="flex items-center justify-between">
        <h1 className="text-page">Classes</h1>
        {!status && <ClassActions />}
      </div>
      {status || !courses.length ? (
        <p role="status" className="mt-6 border-t border-divider pt-5 text-muted">
          {status || 'No classes yet. Add your first class to start organizing your coursework.'}
        </p>
      ) : (
        <>
          <div className="my-6 flex gap-3">
            <input type="search" className={field + ' min-w-0 max-w-md'} aria-label="Search classes"
              placeholder="Search classes" value={search} onChange={e => setSearch(e.target.value)} />
            <select aria-label="Class status" className={field + ' max-w-32'} value={view}
              onChange={e => setView(e.target.value)}>
              <option value="All">All classes</option>
              <option>Active</option>
              <option>Archived</option>
            </select>
          </div>
          {!filtered.length && <p role="status">No matches. Try another search or status.</p>}
          <ul className="divide-y divide-divider border-y border-divider">
            {filtered.map(course => (
              <li key={course.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <Link className="min-w-0 flex-1 basis-56 py-1 hover:text-accent hover:underline"
                  to={`/classes/${course.id}`}>
                  <ClassName course={course} />
                  <p className="pl-5 text-secondary wrap-anywhere text-muted">
                    {[course.semester, course.teacher, course.archived && 'Archived'].filter(Boolean).join(' · ')}
                  </p>
                </Link>
                <ClassActions course={course} />
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}

const topics = ['Notes and uploaded documents', 'Learning concepts',
  'Recommended resources', 'Study activity and statistics']

export function Workspace() {
  const { id } = useParams()
  const { courses, status } = useClasses()
  const course = courses.find(c => c.id === id)
  return (
    <div className="max-w-4xl wrap-anywhere">
      <title>{(course?.name ?? 'Classes') + ' | Grove'}</title>
      <Link to="/classes" className="inline-block py-3 text-accent hover:underline">← All classes</Link>
      {!course ? <p role="status">{status || 'Class not found. It may have been deleted or saved in another browser.'}</p> : (
        <>
          <div className="my-4 flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-page">
              <ClassName course={course} heading />
            </h1>
            <ClassActions course={course} />
          </div>
          <section className="border-y border-divider py-5">
            <h2 className="text-section">Overview</h2>
            <p className="mt-2">{[course.semester, course.teacher].filter(Boolean).join(' · ')}</p>
            <p className="text-secondary text-muted">
              {course.archived ? 'Archived' : 'Active'} · Created {new Date(course.createdAt).toLocaleDateString()}
            </p>
            {course.description && <p className="mt-3 whitespace-pre-wrap">{course.description}</p>}
          </section>
          <ClassAssignments key={course.id} classId={course.id} />
          {topics.map(topic => (
            <section key={topic} className="flex flex-wrap justify-between gap-2 border-b border-divider py-4">
              <h2 className="text-item">{topic}</h2>
              <p className="text-secondary text-muted">Coming soon</p>
            </section>
          ))}
        </>
      )}
    </div>
  )
}
