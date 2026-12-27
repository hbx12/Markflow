import { applyInput, createDocument } from '@markflowjs/core'

const revision = { messageId: 'arrival', generation: 1 }
let doc = createDocument(revision)
const decoder = new TextDecoder('utf-8', { fatal: true })
const bytes = new TextEncoder().encode('مرحبا Tokyo')
function append(text) {
  if (text) doc = applyInput(doc, { ...revision, kind: 'append', text, seq: doc.seq + 1 })
}
for (const chunk of [bytes.slice(0, 1), bytes.slice(1)]) {
  append(decoder.decode(chunk, { stream: true }))
}
append(decoder.decode())
doc = applyInput(doc, { ...revision, kind: 'finish', seq: doc.seq + 1 })
console.log(doc.phase, doc.source)
