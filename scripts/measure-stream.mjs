// Run with Node after npm ci in packages/core. No transport, rendering or timers.
import assert from 'node:assert/strict'
import { applyInput, createDocument, parseDocument } from '../packages/core/src/index.js'

const id = { messageId: 'bench', generation: 1 }
const section = '## Status التحديث\n\nOpen **file** `chat.ts` مع نص عربي.\n\n- first\n- second\n\n> hello\n\n'
const median = values => values.sort((a, b) => a - b)[Math.floor(values.length / 2)]
function stream(source, size) {
  let doc = createDocument(id)
  const start = performance.now()
  for (let i = 0; i < source.length; i += size) {
    doc = applyInput(doc, { ...id, kind: 'append', text: source.slice(i, i + size), seq: doc.seq + 1 })
  }
  doc = applyInput(doc, { ...id, kind: 'finish', seq: doc.seq + 1 })
  const ms = performance.now() - start
  assert.equal(doc.source, source)
  assert.deepEqual(doc.blocks.map(b => b.data), parseDocument(source).blocks.map(b => b.data))
  return ms
}
stream(section.repeat(4), 9)
for (const [name, source, size] of [
  ['mixed', section.repeat(48), 9],
  ['mixed', section.repeat(48), 144],
  ['mixed', section.repeat(144), 144],
  ['single paragraph', 'a '.repeat(1992), 9],
  ['reference', '[id]: /guide\n\n' + section.repeat(48), 144],
]) {
  const ms = median(Array.from({ length: 3 }, () => stream(source, size)))
  console.log(name, source.length, size, ms.toFixed(1), 'ms')
}
