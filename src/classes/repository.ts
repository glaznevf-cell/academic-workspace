export interface ClassDetails {
  name: string
  teacher: string
  semester: string
  description: string
  color: string
}

export interface Course extends ClassDetails {
  id: string
  createdAt: string
  archived: boolean
}

export interface ClassRepository {
  list(): Promise<Course[]>
  create(details: ClassDetails): Promise<Course[]>
  update(id: string, changes: ClassDetails | { archived: boolean }): Promise<Course[]>
  remove(id: string): Promise<Course[]>
}

const key = 'grove.classes.v1'

function validCourse(value: unknown): value is Course {
  if (!value || typeof value !== 'object') return false
  const c = value as Partial<Course>
  return typeof c.id === 'string' && /^[a-z0-9_-]+$/i.test(c.id)
    && typeof c.name === 'string' && !!c.name.trim()
    && typeof c.semester === 'string' && !!c.semester.trim()
    && typeof c.teacher === 'string' && typeof c.description === 'string'
    && typeof c.color === 'string' && /^#[0-9a-f]{6}$/i.test(c.color)
    && typeof c.createdAt === 'string' && Number.isFinite(Date.parse(c.createdAt))
    && typeof c.archived === 'boolean'
}

function read(): Course[] {
  const raw = localStorage.getItem(key)
  if (raw === null) return []
  const rows: unknown = JSON.parse(raw)
  // Never overwrite an unreadable collection on the next mutation.
  if (!Array.isArray(rows) || !rows.every(validCourse)
    || new Set(rows.map(c => c.id)).size !== rows.length) {
    throw new Error('Invalid class collection')
  }
  return rows
}

function save(rows: Course[]) {
  if (!rows.every(validCourse)) throw new Error('Invalid class')
  localStorage.setItem(key, JSON.stringify(rows))
  return rows
}

export const classRepository: ClassRepository = {
  async list() {
    return read()
  },
  async create(details) {
    const course = {
      ...details, id: crypto.randomUUID(), createdAt: new Date().toISOString(), archived: false,
    }
    return save([course, ...read()])
  },
  async update(id, changes) {
    const rows = read()
    if (!rows.some(c => c.id === id)) throw new Error('Class no longer exists')
    return save(rows.map(c => c.id === id ? { ...c, ...changes } : c))
  },
  async remove(id) {
    return save(read().filter(c => c.id !== id))
  },
}
