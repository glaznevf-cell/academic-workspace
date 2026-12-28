import { Appearance } from './Appearance'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Plus } from 'lucide-react'
import { classRepository, type Course } from './repository'
import { useClasses } from './useClasses'

const button = 'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-md px-3 text-item hover:bg-hover md:min-h-9 disabled:opacity-60'
export const field = 'block w-full rounded-md border border-muted bg-workspace px-3 py-2 text-ink'
const primary = button + ' bg-accent text-workspace hover:bg-accent hover:underline'

export function ClassActions({ course }: { course?: Course }) {
  const { setCourses } = useClasses()
  const dialog = useRef<HTMLDialogElement>(null)
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const title = course ? 'Edit class' : 'Add Class'

  useEffect(() => {
    if (editing) dialog.current?.showModal()
  }, [editing])

  async function commit(operation: () => Promise<Course[]>) {
    setBusy(true)
    setError('')
    try {
      setCourses(await operation())
      dialog.current?.close()
    } catch {
      setError('Changes could not be saved. Check browser storage and try again.')
    } finally {
      setBusy(false)
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const value = (key: string) => String(data.get(key) ?? '').trim()
    const image = value('preview') || undefined
    const imageId = value('imageId') || undefined
    if (!value('appearance') || (value('appearance') === 'Image' && !imageId && !image)) {
      setError('Choose an image and wait for its preview, or select another appearance.')
      return
    }
    const details = {
      subject: value('subject') || undefined, icon: value('icon') || undefined, imageId,
      name: value('name'), teacher: value('teacher'), semester: value('semester'),
      description: value('description'), color: value('color'),
    }
    if (!details.name || !details.semester) {
      setError('Enter a class name and semester. Spaces alone are invalid.')
      return
    }
    commit(() => course ? classRepository.update(course.id, details, image) : classRepository.create(details, image))
  }

  function remove(current: Course) {
    if (window.confirm(`Permanently delete “${current.name}”? Assignments will be kept for reassignment. Class deletion cannot be undone.`)) {
      commit(() => classRepository.remove(current.id))
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-1">
        <button className={course ? button : primary} disabled={busy} onClick={() => {
          setError('')
          setEditing(true)
        }}>
          {!course && <Plus size={16} aria-hidden />} {course ? 'Edit' : title}
        </button>
        {course && <>
          <button className={button} disabled={busy}
            onClick={() => commit(() => classRepository.update(course.id, { archived: !course.archived }))}>
            {course.archived ? 'Restore' : 'Archive'}
          </button>
          <button className={button + ' text-muted'} disabled={busy} onClick={() => remove(course)}>Delete</button>
        </>}
      </div>
      {error && !editing && <p role="alert">{error}</p>}
      {editing && <dialog ref={dialog} aria-label={title} onClose={() => {
        setEditing(false)
        setError('')
      }}
        className="m-auto w-[min(28rem,92vw)] rounded-lg border border-divider bg-surface p-5 text-ink backdrop:bg-black/40">
        <form onSubmit={submit} className="grid grid-cols-1 gap-3">
          <h2 className="text-section">{title}</h2>
          <label>Class name
            <input name="name" required className={field} defaultValue={course?.name} />
          </label>
          <label>Teacher or professor (optional)
            <input name="teacher" className={field} defaultValue={course?.teacher} />
          </label>
          <label>Semester
            <input name="semester" required className={field} defaultValue={course?.semester} />
          </label>
          <label>Description (optional)
            <textarea name="description" rows={3} className={field} defaultValue={course?.description} />
          </label>
          <Appearance course={course} disabled={busy} />
          {error && <p role="alert">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" className={button} onClick={() => dialog.current?.close()}>Cancel</button>
            <button className={primary} disabled={busy}>{course ? 'Save changes' : 'Create class'}</button>
          </div>
        </form>
      </dialog>}
    </>
  )
}
