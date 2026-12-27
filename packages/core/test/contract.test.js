import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
import { applyInput, createDocument, parseDocument } from '@markflowjs/core'
import { iconParts, readDiagram } from '@markflowjs/core/semantic'

const id = { messageId: 'رسالة', generation: 0 }
const send = (doc, seq, kind, text) => applyInput(doc, { ...id, seq, kind, text })
const fence = (body, lang = 'diagram') => '~~~' + lang + '\n' + body + '\n~~~'
const block = source => parseDocument(source).blocks[0]
const graph = {
  title: 'رحلة Trip', direction: 'horizontal',
  nodes: [{ id: 'أ', label: 'Start' }, { id: '東京', label: 'End' }],
  edges: [{ from: 'أ', to: '東京' }],
}
const jsonBlock = value => block(fence(JSON.stringify(value)))

test('syntax, UTF-16 spans and immutable public data', () => {
  const source = '🌍 مرحبا\r\n\r\n~~trip~~'
  const doc = parseDocument(source)
  assert.equal(doc.phase, 'finished')
  assert.equal(doc.blocks[1].span.start, source.indexOf('~~'))
  assert.equal(doc.blocks[1].data.children[0].type, 'delete')
  assert.equal(parseDocument(source, { dialect: 'commonmark' }).blocks[1].data.children[0].type, 'text')
  for (const { span, raw } of doc.blocks) assert.equal(raw, source.slice(span.start, span.end))
  assert.throws(() => { doc.blocks[1].data.children.length = 0 }, TypeError)
  assert.throws(() => createDocument({ ...id, generation: -1 }), TypeError)
  assert.throws(() => send(createDocument(id), 0, 'finish'), RangeError)
})

test('a split closing line stays inert through retries and gaps until recovery', () => {
  const source = fence(JSON.stringify(graph))
  const doc = send(createDocument(id), 1, 'append', source)
  assert.equal(doc.blocks[0].state, 'open')
  assert.equal(readDiagram(doc.blocks[0]), undefined)
  assert.equal(send(doc, 1, 'append', source), doc)
  assert.equal(send(doc, 1, 'append', 'other').diagnostic, 'conflict')
  const gap = send(doc, 3, 'finish')
  assert.equal(gap.diagnostic, 'gap')
  assert.equal(send(gap, 2, 'append', '\n'), gap)
  const ready = send(gap, 2, 'snapshot', source + '\n')
  assert.equal(ready.diagnostic, null)
  assert.deepEqual(readDiagram(ready.blocks[0]), graph)
  for (const kind of ['finish', 'cancel']) {
    const end = send(ready, 3, kind)
    assert.equal(end.phase, kind === 'finish' ? 'finished' : 'cancelled')
    assert.equal(send(end, 4, 'append', 'late'), end)
    assert.equal(end.blocks[0].state, kind === 'finish' ? 'ready' : 'fallback')
  }
  assert.equal(block('~~~diagram\n{}').state, 'fallback')
})

test('D2 requires opt-in and bounded, unambiguous data', () => {
  const step = { id: 'one', focus: ['أ'], text: 'ابدأ' }
  const d2 = { ...graph, version: 'D2', steps: [step] }
  assert.equal(readDiagram(jsonBlock(d2)), undefined)
  const opts = { steps: true }
  assert.deepEqual(readDiagram(jsonBlock(d2), opts), d2)
  for (const edit of [
    { version: 'D3' }, { version: 'D0' }, { extra: true }, { title: 'a\u202eb' },
    { nodes: [graph.nodes[0], graph.nodes[0]] }, { edges: [{ from: 'أ', to: '?' }] },
    { edges: Array(49).fill(graph.edges[0]) }, { groups: [{}] },
    { ...d2, steps: [{ ...step, focus: ['أ', 'أ'] }] }, { ...d2, steps: [step, step] },
  ]) assert.equal(readDiagram(jsonBlock({ ...graph, ...edit }), opts), undefined)
  const raw = JSON.stringify(graph)
  const duplicate = '{"ti\\u0074le":"hidden",' + raw.slice(1)
  for (const body of [duplicate, '{', raw.padEnd(32769), raw + 'x']) {
    const candidate = block(fence(body))
    assert.equal(readDiagram(candidate), undefined)
    assert.equal(candidate.data.value, body)
  }
})

test('literal icon tokens honor names, escaping, labels and tones', () => {
  const token = ':icon[فريق:نجمة,فوز,success]:'
  assert.deepEqual(iconParts(token + ' فوز', token + ' فوز')[1],
    { name: 'فريق:نجمة', label: 'فوز', tone: 'success', decorative: true })
  assert.deepEqual(iconParts(token, '\\' + token), [token])
  for (const value of ['$' + token + '$', ':icon[bad/id]:', ':icon[x,,info]:',
    ':icon[x,X,unknown]:', ':icon[' + 'a'.repeat(65) + ']:']) {
    assert.deepEqual(iconParts(value, value), [value])
  }
})

test('component names and versions are opaque to core even when malformed', () => {
  for (const body of ['{', '{"component":"shop.card","version":1,"props":{}}',
    '{"component":"../file","version":-1,"props":[]}']) {
    const candidate = block(fence(body, 'component'))
    assert.equal(candidate.kind, 'code')
    assert.equal(candidate.data.value, body)
    assert.equal(readDiagram(candidate), undefined)
  }
})

test('the documented syntax examples parse directly from the contract', () => {
  const source = readFileSync(new URL('../../../docs/en/contract.md', import.meta.url), 'utf8')
  const examples = parseDocument(source).blocks.filter(b =>
    b.kind === 'code' && ['component', 'diagram'].includes(b.data.lang))
  assert.equal(examples.length, 2)
  assert.deepEqual(readDiagram(examples[0]), graph)
  assert.equal(examples[1].state, 'ready')
  assert.deepEqual(JSON.parse(examples[1].data.value),
    { component: 'shop.card', version: 1, props: { title: 'Trip' } })
})
