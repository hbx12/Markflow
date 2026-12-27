import assert from 'node:assert/strict'
import test from 'node:test'
import { createDocument } from '@markflowjs/core'
import { createInspector } from '@markflowjs/core/inspector'

const revision = { messageId: 'PRIVATE-ID', generation: 789123 }
const input = (seq, kind, text) => ({ ...revision, seq, kind, text })

test('measures actual calls and preserves gap recovery, conflicts and cancellation', t => {
  const inspect = createInspector()
  const times = [42, 45.125]
  t.mock.method(performance, 'now', () => times.shift() ?? 50)
  let doc = createDocument(revision)
  doc = inspect.applyInput(doc, input(1, 'append', 'مرحبا Markdown\n\n~~~js\nSECRET'))
  assert.deepEqual(inspect.events()[0].states, ['ready', 'open'])
  assert.equal(inspect.events()[0].elapsedMs, 3.13)
  doc = inspect.applyInput(doc, input(3, 'finish'))
  doc = inspect.applyInput(doc, input(3, 'snapshot', 'SECRET'))
  doc = inspect.applyInput(doc, input(3, 'append', 'other'))
  doc = inspect.applyInput(doc, input(4, 'cancel'))
  assert.equal(inspect.applyInput(doc, input(5, 'append', 'late')), doc)
  assert.deepEqual(inspect.events().map(e => e.diagnostic), [null, 'gap', null, 'conflict', null, null])
  assert.equal(inspect.events().at(-1).phase, 'cancelled')
  assert.equal(inspect.events().at(-1).outcome, 'ignored')
  assert.doesNotMatch(inspect.exportJSON(), /PRIVATE|SECRET|789123|مرحبا/)
})

test('keeps errors opaque, snapshots immutable and history bounded', t => {
  const spies = ['log', 'info', 'warn', 'error', 'debug'].map(key => t.mock.method(console, key, () => {}))
  const inspect = createInspector()
  const text = '[SECRET](https://private.example/token)\n\n'.repeat(30)
  const doc = inspect.applyInput(createDocument(revision), input(1, 'append', text))
  assert.throws(() => inspect.applyInput(doc, input(2, 'SECRET')), TypeError)
  const failure = new Error('SECRET')
  assert.throws(() => inspect.applyInput(doc, { get kind() { throw failure } }), e => e === failure)
  assert.equal(inspect.events().at(-1).outcome, 'error')
  assert.doesNotMatch(inspect.exportJSON(), /SECRET|PRIVATE|private|token|789123/)
  assert.throws(() => inspect.events()[0].states.push('SECRET'))
  for (let i = 0; i < 20; i++) {
    assert.throws(() => inspect.applyInput(doc, input(-1, 'append', text)), RangeError)
  }
  assert.equal(inspect.events().length, 16)
  assert.equal(inspect.events()[0].omitted, 10)
  assert.ok(Buffer.byteLength(inspect.exportJSON()) < 6000)
  assert.deepEqual(JSON.parse(inspect.exportJSON()), inspect.events())
  assert.doesNotMatch(inspect.exportJSON(), /PRIVATE|SECRET|private|789123|token/)
  assert.ok(spies.every(spy => spy.mock.callCount() === 0))
  inspect.clear()
  assert.equal(inspect.exportJSON(), '[]')
})
