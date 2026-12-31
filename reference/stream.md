# Streaming

Markflow 0.2.0-rc.0 · Unpublished source · npm starters use 0.1.0 · [Reference](index.md)

Feed one ordered sequence into each message generation. Use the latest returned document for every operation.

## Decode bytes once

If the transport emits bytes, reuse one decoder per generation and flush it at normal EOF. Save **decode.mjs** in either starter and run `node decode.mjs`. The split falls inside the first Arabic character. Expect `finished مرحبا Tokyo`. For malformed UTF-8 this strict decoder throws. Abort delivery and cancel the active generation. Skip decoding for strings.

**decode.mjs**

~~~~js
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
~~~~

## Deltas or snapshots

**append** adds only the new suffix. **snapshot** replaces the whole source. Sending “H” and then “Hi” as appends yields “HHi”. Use snapshots when the upstream sends the entire response so far.

## Recover a gap

Save **stream.mjs** and run `node stream.mjs`. The second append skips event 2. Replace the entire prefix with an authoritative snapshot before finishing.

**stream.mjs**

~~~~js
import { createDocument, applyInput } from '@markflowjs/core'
const id = { messageId: 'flight', generation: 1 }
let doc = createDocument(id)
doc = applyInput(doc, { ...id, kind: 'append', text: 'Gate ', seq: 1 })
doc = applyInput(doc, { ...id, kind: 'append', text: '4', seq: 3 })
console.log(doc.diagnostic, doc.seq)
doc = applyInput(doc, { ...id, kind: 'snapshot', text: 'Gate B4', seq: 3 })
doc = applyInput(doc, { ...id, kind: 'finish', seq: 4 })
console.log(doc.phase, doc.source)
~~~~

Expect `gap 1` and then `finished Gate B4`. The missing event was never guessed. See [applyInput](core.md#applyinput) for conflicts and idempotent retries.

## Stop safely

Pausing is a host decision. Stop delivering events and retain the document to resume. **finish** closes a normal reply. **cancel** ends the generation with literal fallback blocks. A new attempt needs a new generation.

Version 0.1.0 reparses the accumulated source on accepted updates. The unreleased 0.1.1 branch and this candidate can reuse a stable prefix on append. Long paragraphs, references and snapshots can still require a full parse. Batch small deltas in the host for long messages and measure in your own app with the [inspector](inspector.md).

## Keep reading after cancel

Candidate archives only. Set `<Markflow document={doc} cancelView="markdown" />` on React or Basic. Core still marks cancelled blocks as fallback. The default source view is unchanged. In reading mode React uses the parsed Markdown tree, including open code as plain code. It bypasses host block, text, diagram and icon renderers, including extensions, highlighters and external media. Normal link navigation and explicit copy controls remain available. Copy the entire received prefix from `doc.source`, including delimiters and original line endings. A code copy contains the code body.

In [Playground](https://hbx12.github.io/Markflow/#play), choose Keep formatting on cancel. Try toggling after stopping. The full renderer attempts selection restoration for literal text in the same mounted message. Reopening a saved cancelled document is display-only. Save the phase as well as the text. Replaying into a fresh generation is a separate host decision. Never revive actions from a transcript.

In the [preview app](preview.md) run `node cancel.mjs`. Expect cancelled true true. A late append cannot change the CRLF source or remove emphasis from the stopped view.

**cancel.mjs**

~~~~js
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createDocument, applyInput } from '@markflowjs/core'
import { Markflow } from '@markflowjs/react'

const id = {messageId:'reply',generation:1}
const text = '**حجز** B4\r\n\r\n~~~js\r\nconst seat ='
const live = applyInput(createDocument(id),{...id,kind:'append',seq:1,text})
const stopped = applyInput(live,{...id,kind:'cancel',seq:2})
const late = applyInput(stopped,{...id,kind:'append',seq:3,text:'1'})
const html = renderToStaticMarkup(createElement(Markflow,{
  document:late, cancelView:'markdown'
}))
console.log(late.phase, late.source === text, html.includes('<strong>حجز</strong>'))
~~~~
