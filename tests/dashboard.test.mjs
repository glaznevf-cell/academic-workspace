import test from 'node:test'
import assert from 'node:assert/strict'
import { dashboardData, weekDays } from '../src/pages/dashboardData.ts'

const now = new Date(2027, 0, 1, 12)
const task = { kind: 'assignment', type: 'Homework', date: '2027-01-01', time: '', status: 'Not started' }

test('Monday weeks cross years and preserve local dates', () => {
  const days = weekDays([task], now, 0)
  assert.equal(days.length, 7)
  assert.equal(days[0].key, '2026-12-28')
  assert.equal(days[4].items[0], task)
  assert.equal(days[6].key, '2027-01-03')
  assert.equal(weekDays([], now, 1)[0].key, '2027-01-04')
  assert.equal(weekDays([], now, -1)[6].key, '2026-12-27')
})

test('summary includes exams once and excludes completed assignments and events', () => {
  const exam = { ...task, type: 'Exam' }
  const quiz = { ...task, type: 'Test', time: '11:00' }
  const event = { kind: 'event', date: task.date }
  const data = dashboardData([task, exam, quiz, event, { ...task, status: 'Completed' },
    { ...event, date: '2027-01-02' }], now)
  assert.deepEqual(data, {
    upcomingCount: 2, upcoming: [task], exams: [exam], overdue: [quiz], events: [event],
  })
})
