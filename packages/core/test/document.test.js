import { test } from 'node:test'
import assert from 'node:assert/strict'
import { applyInput, createDocument } from '@markflowjs/core'

const revision = { messageId: 'reply', generation: 1 }
const empty = createDocument(revision)
const send = (doc, text, kind = 'append', seq = doc.seq + 1) =>
  applyInput(doc, { ...revision, seq, text, kind })
const finish = doc => send(doc, undefined, 'finish')

test('equal paragraphs get distinct keys and completed blocks retain object identity', () => {
  const doc = send(empty, 'مرحبا\n\nمرحبا\n\n')
  const [first, second] = doc.blocks
  assert.equal(first.state, 'ready')
  assert.equal(second.state, 'ready')
  assert.notEqual(first.key, second.key)
  const next = send(doc, 'third')
  assert.equal(next.blocks[0], first)
  assert.equal(next.blocks[1], second)
  assert.equal(finish(next).blocks[0], first)
  assert.throws(() => { first.data.children[0].value = 'changed' }, TypeError)
})

test('continuing or reclassifying a block keeps its key and advances the version', () => {
  for (const [first, tail, kind] of [
    ['كت', 'اب', 'paragraph'], ['title\n', '===\n', 'heading'],
    ['a | b\n', '---|---\n', 'table'], ['- item', '\n- other', 'list'],
  ]) {
    const doc = send(empty, first)
    const [before] = doc.blocks
    const [after] = send(doc, tail).blocks
    assert.equal(before.state, 'open')
    assert.equal(after.kind, kind)
    assert.equal(after.key, before.key)
    assert.equal(after.version, before.version + 1)
  }
})

test('late definitions update affected references without invalidating unrelated blocks', () => {
  const doc = send(empty, '[site][ref]\n\nثابت\n\n')
  const next = send(doc, '[ref]: /one\n\n[ref]: /two\n')
  const [link, stable] = next.blocks
  assert.equal(link.key, doc.blocks[0].key)
  assert.ok(link.version > doc.blocks[0].version)
  assert.deepEqual(link.dependsOn, ['ref'])
  assert.equal(link.targets[0].url, '/one')
  assert.equal(stable, doc.blocks[1])
  const edited = send(next, next.source.replace('[ref]: /one\n\n', ''), 'snapshot')
  assert.equal(edited.blocks[0].targets[0].url, '/two')
  assert.equal(edited.blocks[0].version, link.version + 1)
})

test('a snapshot reconciles unchanged edges and retires ambiguous keys', () => {
  const before = send(empty, 'first\n\nold\n\nlast')
  const after = send(before, 'first\n\nnew text\n\nlast', 'snapshot')
  assert.equal(after.blocks[0], before.blocks[0])
  assert.notEqual(after.blocks[1].key, before.blocks[1].key)
  assert.equal(after.blocks[2].key, before.blocks[2].key)
  assert.equal(after.blocks[2].span.start, after.source.indexOf('last'))
  const repeated = send(empty, 'same\n\nsame')
  const [only] = send(repeated, 'same', 'snapshot').blocks
  assert.ok(repeated.blocks.every(block => block.key !== only.key))
})

test('UTF-16 slices preserve emoji, CRLF and literal Markdown at every split', () => {
  const text = 'ع🌍**ب**\r\n\r\n> block\r\n\r\n~~~js\r\nx\r\n~~~'
  const content = doc => doc.blocks.map(({ key, version, ...rest }) => rest)
  const expected = content(finish(send(empty, text)))
  for (let i = 0; i <= text.length; i++) {
    const doc = finish(send(send(empty, text.slice(0, i)), text.slice(i)))
    assert.equal(doc.source, text)
    assert.deepEqual(content(doc), expected)
    for (const block of doc.blocks) assert.equal(block.raw, text.slice(block.span.start, block.span.end))
  }
})

test('fences require an explicit matching close and a stable line boundary', () => {
  for (const marker of ['````', '~~~']) {
    const open = send(empty, marker + 'diagram\ntext\n')
    const pending = send(open, marker)
    assert.equal(pending.blocks[0].state, 'open')
    assert.equal(finish(pending).blocks[0].state, 'ready')
    assert.equal(send(pending, '\r').blocks[0].state, 'open')
    assert.equal(send(pending, '\r\n').blocks[0].state, 'ready')
    for (const invalid of ['', marker.slice(1), marker + 'x', '    ' + marker]) {
      assert.equal(finish(send(open, invalid)).blocks[0].state, 'fallback')
    }
  }
})

test('duplicates, stale generations, gaps and conflicts never corrupt the source', () => {
  const doc = send(empty, 'a')
  assert.equal(send(doc, 'a', 'append', 1), doc)
  for (const change of [{ generation: 0 }, { messageId: 'other' }]) {
    assert.equal(applyInput(doc, { ...revision, ...change, kind: 'finish', seq: 2 }), doc)
  }
  for (const [seq, issue] of [[1, 'conflict'], [3, 'gap']]) {
    const paused = send(doc, 'b', 'append', seq)
    assert.equal(paused.diagnostic, issue)
    assert.equal(send(paused, 'c'), paused)
    const restored = send(paused, 'abc', 'snapshot', 4)
    assert.equal(restored.source, 'abc')
    assert.equal(restored.diagnostic, null)
    assert.equal(send(restored, 'stale', 'snapshot', 1), restored)
    const cancelled = send(paused, undefined, 'cancel', 5)
    assert.equal(cancelled.source, 'a')
    assert.equal(cancelled.blocks[0].state, 'fallback')
    assert.equal(send(cancelled, 'late'), cancelled)
  }
  const done = finish(doc)
  assert.equal(send(done, 'late'), done)
})

test('keys are scoped to the message and generation', () => {
  const keys = [revision, { ...revision, generation: 2 }, { ...revision, messageId: 'other' }]
    .map(id => applyInput(createDocument(id), { ...id, kind: 'append', seq: 1, text: 'same' }).blocks[0].key)
  assert.equal(new Set(keys).size, 3)
})

test('a trusted snapshot can repair a conflict at the current sequence', () => {
  const paused = send(send(empty, 'original'), 'different', 'append', 1)
  const restored = send(paused, 'corrected', 'snapshot', 1)
  assert.equal(restored.diagnostic, null)
  assert.equal(restored.source, 'corrected')
  assert.equal(send(restored, '!').source, 'corrected!')
})

test('definitions inside containers resolve without moving the referencing block', () => {
  const doc = send(empty, '[ref]\n\n')
  const updated = send(doc, '> [ref]: /path')
  assert.equal(updated.blocks[0].key, doc.blocks[0].key)
  assert.equal(updated.blocks[0].targets[0].url, '/path')
})

test('after a correction the tree matches an independent parse and unaffected keys survive', async () => {
  const { fromMarkdown } = await import('mdast-util-from-markdown')
  const before = send(empty, 'مبيعات\n\nخطأ\n\n**الطلبات**')
  const corrected = 'مبيعات\n\n## يناير\n\n**الطلبات**'
  const after = finish(send(before, corrected, 'snapshot', 2))
  assert.deepEqual(after.blocks.map(block => block.data), fromMarkdown(corrected).children)
  assert.equal(after.blocks[0].key, before.blocks[0].key)
  assert.notEqual(after.blocks[1].key, before.blocks[1].key)
  assert.equal(after.blocks[2].key, before.blocks[2].key)
})

test('append checkpoints preserve full-parse positions, references and container boundaries', () => {
  const cases = [
    'مرحبا 🌍\n\n## News\n\nwww.example.org and mailto:a@b.com\n\n> hello\n> - item',
    '# Start\r\n\r\nأهلاً\r\n\r\n~~~ts\r\nconst x = 1\r\n~~~\r\n',
    'one\n\n- list\n\n  continuation\n\n    indented\n\n    next',
    'one\n\n[id]\n\n[id]: /later\n\n[id]',
    '[id]: /first\n\ntext\n\n[id]\n\n[^a]\n\n[^a]: footnote',
    'first\n\n\uFEFFheading\n\n| A | B |\n|---|---|\n| 1 | 2 |',
  ]
  for (const dialect of ['gfm', 'commonmark']) {
    const initial = createDocument({ ...revision, dialect })
    for (const source of cases) {
      let doc = initial
      for (const char of source) {
        doc = send(doc, char)
        // One complete prefix from an empty document cannot reuse any blocks.
        const full = send(initial, doc.source)
        const shape = ({ key, version, ...block }) => block
        assert.deepEqual(doc.blocks.map(shape), full.blocks.map(shape))
      }
      assert.deepEqual(finish(doc).blocks.map(b => b.data), finish(send(initial, source)).blocks.map(b => b.data))
    }
  }
})
