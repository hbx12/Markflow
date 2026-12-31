# AI SDK

Markflow 0.2.0-rc.0 · Unpublished source · npm starters use 0.1.0 · [Reference](index.md)

[Try the candidate readers and replay](readers.md) for ordered text, tool and source parts. This page starts with the published 0.1.0 text path.

The AI SDK returns cumulative UI messages. Replace the previous view after every update. This example uses the real **ai 7.1.20** reader and a local stream of decoded UI chunks.

## Add the reader

In the [starter app](start.md) install the SDK separately. Markflow has no provider dependency.

**Terminal**

~~~~sh
npm install --save-exact ai@7.1.20
~~~~

## Read one assistant reply

Save **sdk.mjs** and run `node sdk.mjs`. The fixture ends with a finish event and a clean close. In React, publish doc to state after each update.

**sdk.mjs**

~~~~js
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
~~~~

Expect `finished Gate **B4** مرحبًا` once. The stars remain in the source and become bold when rendered.

## Transport boundary

The sample joins text parts only. With a real source, intercept abort and finish before the reader, cancel on abnormal closure, ignore later frames, and abort the underlying request. Do not treat an arbitrary EOF as success. Preserve part boundaries with [MessageView](messages.md) when text is interleaved with citations or tools. Resolve IDs through trusted host maps.

This path does not implement HTTP framing, approvals, reasoning streams or provider-specific metadata. Never put a provider key in browser code.

## Candidate text adapter

With candidate Core, import `assistantSnapshot` and replace the text extraction and update inside the loop with `doc = assistantSnapshot(doc, id.generation, message)`. Capture the generation at request start. A mismatched generation, ID, role, cancelled document or missing text leaves the document unchanged. Tool parts never grant permissions. Retain finish and cancel handling in your host.
