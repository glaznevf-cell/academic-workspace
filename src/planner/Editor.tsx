import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { useClasses } from '../classes/useClasses'
import { localDay, priorities, statuses, types, validate, type Draft } from './repository'
import type { Planner, Selection } from './usePlanner'

export const button = 'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-md border border-divider px-3 text-item hover:bg-hover md:min-h-9'
export const primary = 'min-h-11 cursor-pointer rounded-md bg-accent px-4 text-item text-workspace hover:underline md:min-h-9'
export const field = 'mt-1 block min-h-10 w-full min-w-0 rounded-md border border-muted bg-workspace px-2 py-1.5 text-body text-ink'

export function PlannerFeedback({ planner }: { planner: Planner }) {
  if (planner.notice) return <p role="status" className="py-4 text-muted">{planner.notice}</p>
  if (planner.selection) return <Editor planner={planner} selection={planner.selection} />
  return planner.error && <p role="alert">{planner.error}</p>
}

function Editor({ planner, selection }: { planner: Planner, selection: Selection }) {
  const { courses, status } = useClasses()
  const { original, kind } = selection
  const task = original?.kind === 'assignment' ? original : undefined
  const event = original?.kind === 'event' ? original : undefined
  const [allDay, setAllDay] = useState(!original?.time)
  const [message, setMessage] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => { dialog.current?.showModal() }, [])
  const classId = task?.classId ?? selection.classId
  const missing = classId && !courses.some(course => course.id === classId)
  const blocked = kind === 'assignment' && !classId && !courses.length

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const value = (key: string) => String(form.get(key) ?? '').trim()
    const shared = { title: value('title'), description: value('description'), date: value('date'), time: value('time') }
    const draft: Draft = kind === 'event' ? { ...shared, kind, end: value('end') } : {
      ...shared, kind, classId: value('classId'), minutes: value('minutes') ? Number(value('minutes')) : null,
      priority: value('priority') as typeof priorities[number],
      type: value('type') as typeof types[number],
      status: value('status') as typeof statuses[number],
    }
    const problem = validate(draft)
    setMessage(problem)
    if (!problem) planner.commit(draft, original)
  }

  return (
    <dialog ref={dialog} aria-labelledby="editor-title" onCancel={() => planner.open(null)}
      className="m-auto max-h-[92dvh] w-[min(31rem,94vw)] rounded-lg border border-divider bg-surface p-5 text-ink backdrop:bg-black/40">
      <form onSubmit={submit} className="grid grid-cols-2 gap-3 [&_label]:min-w-0">
        <h2 id="editor-title" className="col-span-2 text-section">{original ? 'Edit' : 'New'} {kind}</h2>
        {blocked ? <p className="col-span-2">{status || 'Create a class before adding assignments.'} <Link className="text-accent underline" to="/classes">Classes</Link></p> : <>
          <label className="col-span-2">Title<input className={field} name="title" required defaultValue={original?.title} /></label>
          {kind === 'assignment' && <>
            <label className="col-span-2">Class
              <select required className={field} name="classId" defaultValue={classId ?? ''}>
                <option value="" disabled>Select a class</option>
                {missing && <option value={classId}>Missing class · reassign when ready</option>}
                {courses.map(c => <option key={c.id} value={c.id}>{c.name} · {c.semester}{c.archived && ' (archived)'}</option>)}
              </select>
            </label>
            <label>Type<select className={field} name="type" defaultValue={task?.type}>
              {types.map(x => <option key={x}>{x}</option>)}
            </select></label>
            <label>Priority<select className={field} name="priority" defaultValue={task?.priority ?? 'Medium'}>
              {priorities.map(x => <option key={x}>{x}</option>)}
            </select></label>
            <label>Status<select className={field} name="status" defaultValue={task?.status}>
              {statuses.map(x => <option key={x}>{x}</option>)}
            </select></label>
            <label>Estimate (min)<input className={field} name="minutes" type="number" min="1" defaultValue={task?.minutes ?? ''} /></label>
          </>}
          <label>{kind === 'event' ? 'Date' : 'Due date'}
            <input className={field} type="date" name="date" required max="9999-12-31" min="0001-01-01"
              defaultValue={original?.date ?? selection.date ?? localDay(planner.now)} />
          </label>
          {kind === 'assignment' ?
            <label>Due time (optional)<input className={field} type="time" name="time" defaultValue={task?.time} /></label>
            : <>
              <label className="flex items-center gap-2 pt-5">
                <input type="checkbox" checked={allDay} onChange={e => setAllDay(e.target.checked)} /> All day
              </label>
              {!allDay && <>
                <label>Start time<input className={field} type="time" name="time" required defaultValue={event?.time} /></label>
                <label>End (optional)<input className={field} type="time" name="end" defaultValue={event?.end} /></label>
              </>}
            </>}
          <label className="col-span-2">Description (optional)
            <textarea className={field} name="description" defaultValue={original?.description} />
          </label>
        </>}
        {(message || planner.error) && <p className="col-span-2" role="alert">{message || planner.error}</p>}
        <div className="col-span-2 flex flex-wrap justify-end gap-2">
          {original && <button type="button" className={button + ' mr-auto'} onClick={() => {
            if (window.confirm(`Permanently delete “${original.title}”?`)) planner.commit(null, original)
          }}>Delete</button>}
          <button type="button" className={button} onClick={() => planner.open(null)}>Cancel</button>
          {!blocked && <button className={primary}>Save</button>}
        </div>
      </form>
    </dialog>
  )
}
