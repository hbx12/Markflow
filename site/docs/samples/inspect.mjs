import { createDocument } from '@markflowjs/core'
import { createInspector } from '@markflowjs/core/inspector'
const trace = createInspector()
const id = { messageId: 'reply', generation: 0 }
trace.applyInput(createDocument(id), { ...id, seq: 1, kind: 'append', text: 'Hello' })
console.log(JSON.parse(trace.exportJSON())[0].outcome)
trace.clear()
console.log(trace.events().length)
