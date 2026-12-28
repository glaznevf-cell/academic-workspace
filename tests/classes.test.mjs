import { images } from '../src/classes/images.ts'
import { storage } from './storage.mjs'
import assert from 'node:assert/strict'
import test from 'node:test'
import { classRepository as classes } from '../src/classes/repository.ts'

const details = { name: 'Test', semester: 'Test', teacher: '', description: '', color: '#abcdef' }

test('class changes preserve identity and other records', async t => {
  storage(t)
  assert.deepEqual(await classes.list(), [])
  const [first] = await classes.create(details)
  const [second] = await classes.create(details)
  assert.notEqual(first.id, second.id)
  const edit = { ...details, name: 'Edited' }
  await classes.update(first.id, edit)
  await classes.update(first.id, { archived: true })
  assert.deepEqual(await classes.list(), [second, { ...first, ...edit, archived: true }])
  await classes.update(first.id, { archived: false })
  await classes.remove(second.id)
  assert.deepEqual(await classes.list(), [{ ...first, ...edit }])
})

test('invalid input never reaches storage', async t => {
  const read = storage(t)
  for (const change of [{ name: ' ' }, { semester: '' }, { color: 'invalid' }]) {
    await assert.rejects(classes.create({ ...details, ...change }))
  }
  assert.equal(read(), null)
})

for (const raw of ['{', 'null', '[{}]']) {
  test('preserve unreadable data ' + raw, async t => {
    const read = storage(t, raw)
    await assert.rejects(classes.list())
    await assert.rejects(classes.create(details))
    assert.equal(read(), raw)
  })
}

test('legacy classes retain their ID and color through appearance edits and archive', async t => {
  storage(t)
  const [legacy] = await classes.create(details)
  const appearance = { ...details, subject: 'History', icon: 'Star' }
  await classes.update(legacy.id, appearance)
  await classes.update(legacy.id, { archived: true })
  await classes.update(legacy.id, { archived: false })
  assert.deepEqual(await classes.list(), [{ ...legacy, ...appearance }])
  await classes.update(legacy.id, { ...details, icon: undefined, subject: undefined })
  assert.deepEqual(await classes.list(), [legacy])
})

test('remove obsolete thumbnails and roll back a failed replacement', async t => {
  const read = storage(t)
  const removed = []
  let next = 0
  t.mock.method(images, 'add', async () => String(++next))
  t.mock.method(images, 'remove', async id => removed.push(id))
  const [first] = await classes.create(details, 'first')
  assert.equal(first.imageId, '1')
  assert.equal(read().includes('first'), false)
  const fail = t.mock.method(globalThis.localStorage, 'setItem', () => { throw new Error('Quota') })
  await assert.rejects(classes.update(first.id, details, 'second'))
  fail.mock.restore()
  assert.deepEqual(await classes.list(), [first])
  await classes.update(first.id, details, 'third')
  await classes.remove(first.id)
  assert.deepEqual(removed, ['2', '1', '3'])
})
