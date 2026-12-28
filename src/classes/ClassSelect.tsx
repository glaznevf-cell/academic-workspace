import type { ReactNode } from 'react'
import { ClassMark } from './ClassMark'
import { useClasses } from './useClasses'

interface Props {
  value: string
  onChange: (value: string) => void
  className: string
  required?: boolean
  children?: ReactNode
}

export function ClassSelect({ value, onChange, className, required, children }: Props) {
  const { courses } = useClasses()
  const current = courses.find(c => c.id === value)
  return (
    <span className="flex items-center gap-1.5">
      {current && <ClassMark course={current} small />}
      <select name="classId" required={required} className={className} value={value}
        onChange={event => onChange(event.target.value)}>
        <option value="" disabled={required}>{required ? 'Select a class' : 'All classes'}</option>
        {courses.map(c => (
          <option key={c.id} value={c.id}>{c.name} · {c.semester}{c.archived && ' (archived)'}</option>
        ))}
        {children}
      </select>
    </span>
  )
}
