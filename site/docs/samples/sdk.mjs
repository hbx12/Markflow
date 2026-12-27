import { readUIMessageStream } from 'ai'
import { createDocument, applyInput } from '@markflowjs/core'

const id = { messageId: 'reply', generation: 1 }
const stream = new ReadableStream({
  start(controller) {
    for (const chunk of [
      { type: 'start', messageId: id.messageId },
      { type: 'text-start', id: 'a' },
      { type: 'text-delta', id: 'a', delta: 'Gate **' },
      { type: 'text-delta', id: 'a', delta: 'B4** مرحبًا' },
      { type: 'text-end', id: 'a' },
      { type: 'finish' }
    ]) controller.enqueue(chunk)
    controller.close()
  }
})

let doc = createDocument(id)
function update(kind, text) {
  doc = applyInput(doc, { ...id, kind, text, seq: doc.seq + 1 })
}
try {
  const messages = readUIMessageStream({ stream, terminateOnError: true })
  for await (const message of messages) {
    if (message.id !== id.messageId || message.role !== 'assistant') continue
    const text = message.parts.filter(p => p.type === 'text')
      .map(p => p.text).join('\n\n')
    update('snapshot', text)
  }
  update('finish')
} catch (error) {
  update('cancel')
  throw error
}
console.log(doc.phase, doc.source)
