import { images } from './images.ts'

export interface Identity {
  subject?: string
  icon?: string
  imageId?: string
}

export interface ClassDetails extends Identity {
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
  create(details: ClassDetails, image?: string): Promise<Course[]>
  update(id: string, changes: ClassDetails | { archived: boolean }, image?: string): Promise<Course[]>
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
  return rows.map(row => {
    for (const field of ['subject', 'icon', 'imageId'] as const) {
      if (typeof row[field] !== 'string') delete row[field]
    }
    return row
  })
}

function save(rows: Course[]) {
  if (!rows.every(validCourse)) throw new Error('Invalid class')
  localStorage.setItem(key, JSON.stringify(rows))
  return rows
}

// Stage new images before updating the class reference. Only retire the old
// thumbnail once the metadata write succeeds, including when storage is full.
async function change(id: string, modify: (rows: Course[], imageId?: string) => Course[], image?: string) {
  const staged = image ? await images.add(image) : undefined
  let previous: string | undefined
  let saved: Course[]
  try {
    const rows = read()
    previous = rows.find(row => row.id === id)?.imageId
    saved = save(modify(rows, staged))
  } catch (error) {
    if (staged) await images.remove(staged).catch(() => {})
    throw error
  }
  if (previous && !saved.some(row => row.imageId === previous)) {
    await images.remove(previous).catch(() => {})
  }
  return saved
}

export const classRepository: ClassRepository = {
  async list() {
    return read()
  },
  async create(details, image) {
    const id = crypto.randomUUID()
    return change(id, (rows, imageId) => [
      { ...details, id, ...(imageId && { imageId }), createdAt: new Date().toISOString(), archived: false }, ...rows,
    ], image)
  },
  async update(id, changes, image) {
    return change(id, (rows, imageId) => {
      if (!rows.some(c => c.id === id)) throw new Error('Class no longer exists')
      return rows.map(c => c.id === id
        ? { ...c, ...changes, ...(imageId && { imageId }) }
        : c)
    }, image)
  },
  async remove(id) {
    return change(id, rows => rows.filter(c => c.id !== id))
  },
}
