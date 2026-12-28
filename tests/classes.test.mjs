import assert from 'node:assert/strict'
import test from 'node:test'
import { classRepository as classes } from '../src/classes/repository.ts'

const details = { name: 'Test', semester: 'Test', teacher: '', description: '', color: '#abcdef' }

function storage(t, initial = null) {
  let raw = initial
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: () => raw,
      setItem: (_, value) => { raw = value },
    },
  })
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else delete globalThis.localStorage
  })
  return () => raw
}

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
