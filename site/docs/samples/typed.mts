import { createDocument, applyInput, type Document, type Input } from '@markflowjs/core'
import { ratioOfSums, type Row, type Ratio } from '@markflowjs/data'

function receive(doc: Document, event: Input): Document {
  return applyInput(doc, event)
}

const id = { messageId: 'flight', generation: 1 }
let doc = createDocument(id)
doc = receive(doc, { ...id, seq: 1, kind: 'append', text: 'البوابة B4' })
doc = receive(doc, { ...id, seq: 2, kind: 'finish' })

const rows: Row[] = [{ id: 'a', amount: 150, orders: 2 }]
const result: Ratio = ratioOfSums(rows, 'amount', 'orders')
console.log(doc.phase, doc.source, result.status === 'ready' ? result.decimal : result.status)
