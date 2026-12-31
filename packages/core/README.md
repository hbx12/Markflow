# @markflowjs/core

Install in your application:

```sh
npm install --save-exact @markflowjs/core@0.2.0
```

If your registry does not yet list 0.2.0, [pack the matching source](https://github.com/hbx12/Markflow/blob/main/reference/preview.md) or stay on 0.1.1 with its bundled declarations. Keep all installed Markflow packages at the same version.

Keep the active generation separate from archived messages. React reading mode uses the cancelled tree without changing document.source.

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

Use [@markflowjs/core/dom](https://github.com/hbx12/Markflow/blob/main/reference/dom.md) in browser hosts and [@markflowjs/core/adapters](https://github.com/hbx12/Markflow/blob/main/reference/readers.md) for bounded display projections. Neither imports React or an SDK.
