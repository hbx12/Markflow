# @markflowjs/core

**Unpublished 0.2.0-rc.0** · [Pack a standalone app](../../reference/preview.md) from this branch. For npm use [0.1.0](../../reference/start.md) and its matching declarations. Keep the active generation separate from archived messages. React reading mode uses the cancelled tree without changing document.source.

ESM Markdown parser and immutable stream state. GFM is the default. Use the commonmark entry to omit GFM parsing.

```js
import { createDocument, applyInput } from '@markflowjs/core'
const id = { messageId: 'answer', generation: 1 }
let doc = createDocument(id)
doc = applyInput(doc, { ...id, kind: 'append', seq: 1, text: 'Hello **world**' })
doc = applyInput(doc, { ...id, kind: 'finish', seq: 2 })
console.log(doc.phase, doc.source)
```

Expect `finished Hello **world**`. Send cumulative text as a snapshot. Start a new generation after cancellation. Appends may reuse a stable prefix after a blank line. Budget for full parsing on long paragraphs, references and snapshots. See the included TypeScript declarations for semantic icons, diagrams and the optional inspector. The parser never authorizes host actions.

[API and examples](https://github.com/hbx12/Markflow/blob/main/reference/core.md) · [Repository](https://github.com/hbx12/Markflow) · [Security](https://github.com/hbx12/Markflow/blob/main/SECURITY.md)

Use [@markflowjs/core/dom](../../reference/dom.md) in browser hosts and [@markflowjs/core/adapters](../../reference/readers.md) for bounded display projections. Both are local candidate entries only. Neither imports React or an SDK.
