# Copy controls

Markflow · npm 0.2.0 · source 0.3.0 · TypeScript and runnable examples · [Reference](index.md)

Copy is opt-in. Pass the boolean prop `copy` to Markflow for both code and tables, or configure each kind. The host still owns whole-message copy.

## Enable and localize

Save **CopyReply.jsx** beside main.jsx. Import CopyReply and use it in place of Markflow with the same document. Try a closed js fence and a table. Expect an Arabic label on each button.

**CopyReply.jsx**

~~~~jsx
import React from 'react'
import { Markflow } from '@markflowjs/react'
import '@markflowjs/react/theme.css'

export function CopyReply({ document }) {
  return <Markflow document={document} copy={{
    locale: 'ar',
    labels: { code: 'نسخ المثال' },
    code: true,
    table: true
  }} />
}
~~~~

Add codeHeader to Markflow to place the button beside a declared language. For whole-message copy, bind a host button to `doc.source` at activation. This includes the fence, language and any fence metadata.

## Which bytes reach the clipboard?

- Code uses `block.data.value` at activation, including available code during streaming. Fence markers, language tags, filenames, line numbers and syntax colors stay out. Empty code disables the button.

- Tables copy `block.raw`, preserving Markdown row order, alignment syntax and escapes. Use `document.source` to copy the full received message. Only top-level default views are eligible. Headless, basic, literal fallback and rendered diagrams add no controls.

## Customize behavior

Set code or table to false independently. locale defaults to en and also accepts ar. labels overrides any key in [CopyOptions](react.md#main-declarations). Return a decorative icon from renderIcon(kind, copied). Keep the button name meaningful.

The browser clipboard needs a secure context and user activation. A trusted writeText(text, kind) can replace it. Throw or reject on failure to show a read-only manual snapshot. The polite status distinguishes an earlier copy if the stream advances. Disable copy before redacting content in a custom view.
