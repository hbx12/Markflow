import { createDocument, applyInput } from '@markflowjs/core'
const id = { messageId: 'flight', generation: 1 }
let doc = createDocument(id)
doc = applyInput(doc, { ...id, kind: 'append', text: 'Gate ', seq: 1 })
doc = applyInput(doc, { ...id, kind: 'append', text: '4', seq: 3 })
console.log(doc.diagnostic, doc.seq)
doc = applyInput(doc, { ...id, kind: 'snapshot', text: 'Gate B4', seq: 3 })
doc = applyInput(doc, { ...id, kind: 'finish', seq: 4 })
console.log(doc.phase, doc.source)
