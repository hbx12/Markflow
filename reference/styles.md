# Renderer & Headless

Markflow · npm 0.2.0 · source 0.3.0 · TypeScript and runnable examples · [Reference](index.md)

Choose the layer you want to own. The same document can be rendered with default styles or with your own components.

## Theme variables

Import `@markflowjs/react/theme.css` once. In **app.css**, set variables on a parent with class reply. This dark palette changes only the subtree.

**app.css**

~~~~css
.reply {
  --markflow-radius: 8px;
  --markflow-font: 1rem/1.75 system-ui, sans-serif;
  --markflow-mono: ui-monospace, monospace;
  --markflow-focus: var(--markflow-accent);
  --markflow-code: var(--markflow-text);
  --markflow-code-panel: var(--markflow-panel);
  background: #101717;
  --markflow-text: #f1f7f6;
  --markflow-accent: #70efcf;
  --markflow-panel: #192625;
  --markflow-border: #455351;
}
~~~~

## Override one heading

Save **Heading.jsx**. Render Heading with document from the first example. The heading gains a header parent. A paragraph consisting of B4 gets a mark element. Other blocks delegate to their original views.

**Heading.jsx**

~~~~jsx
import React from 'react'
import { Markflow } from '@markflowjs/react'

export function Heading({ document }) {
  return <Markflow document={document} headless
    renderBlock={(block, view) =>
      block.kind === 'heading' ? <header>{view()}</header> : view()
    }
    renderText={(value, raw, view) => value === 'B4'
      ? <mark>{value}</mark> : view()}
  />
}
~~~~

## Combine callbacks

Headless omits the wrapper. Host CSS now owns spacing, overflow, contrast and focus. To compose renderers, handle your block kind first and delegate other kinds to the next callback with the same block and view. Passing two renderBlock props overwrites the first. Never turn untrusted strings into HTML.

## Apply tokens to one reply

Save app.css beside main.jsx and add `import './app.css'` after the theme import. Wrap the element in `<div className="reply"><Markflow document={doc} /></div>`. The example is host CSS. You can omit both imports and supply your own styles.

- Text, accent, panel and border control the base palette. Focus controls the keyboard outline. Keep sufficient contrast for each state.
- Radius affects tables, code, quotes, controls and diagram nodes. Font is a CSS font shorthand. Mono is a family list. Code and code-panel apply to plain code and headers. Choose a matching [Shiki theme](highlight.md) separately.
- A standard table sits inside `[data-markflow-table]` for horizontal scrolling. In Headless mode apply overflow yourself. [Table copy](copy.md) uses the original Markdown.

[Try changing the accent and corners](https://hbx12.github.io/Markflow/#experiments/styles). See [diagram controls](diagram.md#step-diagrams) for icon overrides or static output.
