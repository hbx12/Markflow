import test from 'node:test'
import assert from 'node:assert/strict'
import * as full from '@markflowjs/core'
import * as light from '@markflowjs/core/commonmark'

test('CommonMark entry matches the explicit full dialect throughout a stream', () => {
  const revision = { messageId: 'مرحبا', generation: 1 }
  let a = light.createDocument(revision)
  let b = full.createDocument({ ...revision, dialect: 'commonmark' })
  for (const [kind, text] of [['append', '~~Tokyo~~\n'], ['append', '\n~~~js\nx'], ['finish']]) {
    const input = { ...revision, seq: a.seq + 1, kind, text }
    a = light.applyInput(a, input)
    b = full.applyInput(b, input)
    assert.deepEqual(a, b)
  }
  assert.equal(a.blocks[0].data.children[0].type, 'text')
  assert.equal(full.parseDocument('~~Tokyo~~').blocks[0].data.children[0].type, 'delete')
  assert.throws(() => light.parseDocument('x', { dialect: 'gfm' }), TypeError)
  assert.throws(() => light.applyInput(full.createDocument(revision), { ...revision, seq: 1, kind: 'cancel' }), TypeError)
})
