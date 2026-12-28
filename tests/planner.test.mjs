import test from 'node:test'
import assert from 'node:assert/strict'
import { storage } from './storage.mjs'
import { plannerRepository as repo, category, byDeadline, validate } from '../src/planner/repository.ts'

const event = { kind: 'event', title: 'Test', date: '2028-02-29', description: '', time: '', end: '' }
const assignment = {
  kind: 'assignment', title: 'Test', classId: 'missing', date: event.date, description: '',
  type: 'Quiz', priority: 'Medium', status: 'Not started', minutes: null, time: '',
}

test('calendar edits update the same assignment without touching events', async t => {
  storage(t)
  const [original] = await repo.save(assignment)
  const [, independent] = await repo.save(event)
  const [, edited] = await repo.save({ ...assignment, date: '2028-03-01' }, original)
  assert.equal(edited.id, original.id)
  assert.equal(edited.createdAt, original.createdAt)
  assert.equal(edited.date, '2028-03-01')
  assert.deepEqual(await repo.list(), [independent, edited])
  await repo.remove(edited)
  await assert.rejects(repo.save(assignment, edited))
  assert.deepEqual(await repo.list(), [independent])
})

test('due dates and times use the local day and completion overrides overdue', () => {
  const now = new Date(2028, 1, 29, 19, 5)
  assert.equal(category(assignment, now), 'Upcoming')
  assert.equal(category(assignment, new Date(2028, 2, 1)), 'Overdue')
  assert.equal(category({ ...assignment, time: '19:04' }, now), 'Overdue')
  assert.equal(category({ ...assignment, time: '19:06' }, now), 'Upcoming')
  assert.equal(category({ ...assignment, time: '00:00', status: 'Completed' }, now), 'Completed')
  const timed = { ...assignment, time: '10:00' }
  assert.deepEqual([assignment, timed, event].sort(byDeadline), [event, timed, assignment])
})

test('validate dates, times, titles and estimated minutes', () => {
  assert.equal(validate(event), '')
  assert.equal(validate({ ...event, time: '00:00' }), '')
  for (const change of [{ date: '2027-02-29' }, { time: '24:00' }, { end: '10:00' },
    { title: ' ' }, { time: '10:00', end: '09:59' }]) assert.ok(validate({ ...event, ...change }))
  for (const change of [{ minutes: -1 }, { minutes: 1.5 }, { classId: '' }, { status: 'Unknown' }]) {
    assert.ok(validate({ ...assignment, ...change }))
  }
})

test('corrupt planner data is preserved on reads and writes', async t => {
  const read = storage(t, '[{}]')
  await assert.rejects(repo.list())
  await assert.rejects(repo.save(event))
  assert.equal(read(), '[{}]')
})
