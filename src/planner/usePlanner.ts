import { useEffect, useState } from 'react'
import { byDeadline, plannerRepository, type Draft, type Entry, type Task } from './repository'

export type Selection = { kind: Draft['kind'], original?: Entry, date?: string, classId?: string }

export function usePlanner() {
  const [entries, setEntries] = useState<Entry[]>([])
  const [notice, setNotice] = useState('Loading schedule…')
  const [selection, select] = useState<Selection | null>(null)
  const [error, setError] = useState('')
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    let current = true
    plannerRepository.list().then(rows => {
      if (current) {
        setEntries(rows)
        setNotice('')
      }
    }).catch(() => {
      if (current) setNotice('Unable to read the saved schedule. Check browser storage and reload. Existing data was preserved.')
    })
    const timer = setInterval(() => setNow(new Date()), 15000)
    return () => { current = false; clearInterval(timer) }
  }, [])

  function open(value: Selection | null) {
    setError('')
    select(value)
  }

  async function commit(draft: Draft | null, original?: Entry) {
    try {
      if (draft) setEntries(await plannerRepository.save(draft, original))
      else if (original) setEntries(await plannerRepository.remove(original))
      open(null)
    } catch {
      setError('Could not save changes. Check browser storage or reload to see the latest version.')
    }
  }

  const sorted = [...entries].sort(byDeadline)
  return { entries: sorted, tasks: sorted.filter((row): row is Task => row.kind === 'assignment'),
    now, notice, selection, open, commit, error }
}

export type Planner = ReturnType<typeof usePlanner>
