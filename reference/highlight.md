# Code colors

Markflow · npm 0.2.0 · source 0.3.0 · TypeScript and runnable examples · [Reference](index.md)

The separate `@markflowjs/react/highlight` entry uses Shiki to produce React text spans. The main and basic entries do not load it.

## Install the optional peer

In the starter directory use a bundler with dynamic imports and install the peer before building. A missing build dependency cannot be recovered by a browser fallback.

**Terminal**

~~~~sh
npm install --save-exact shiki@4.8.2
~~~~

## Apply the renderer

Save **Colors.jsx**. Render Colors with the same document prop as in the starter. An open or ready js fence containing `const x = 1` gains token colors. Choose light (default) or dark to match the background you provide.

**Colors.jsx**

~~~~jsx
import React from 'react'
import { Markflow } from '@markflowjs/react'
import { createHighlight } from '@markflowjs/react/highlight'
import '@markflowjs/react/theme.css'

const highlight = createHighlight({ theme: 'light' })

export function Colors({ document }) {
  return <Markflow codeHeader document={document} renderBlock={highlight} copy />
}
~~~~

## Limits and fallback

createHighlight returns a renderBlock callback. It loads grammars lazily for JavaScript, TypeScript, JSX, TSX, JSON, Python and shellscript including js, ts, py, sh and bash aliases. Open and ready top-level fences up to 16,384 UTF-16 units are eligible. Once the grammar loads, each edit tokenizes the current block synchronously. Initial coloring waits for an intersecting selection to clear. SSR, unsupported languages, token mismatches and failed imports keep plain code.

For live input use [stream events](stream.md). Finishing an unclosed fence with parseDocument or a finish event preserves the literal source. Enable `codeHeader` to show the declared language above code, alongside optional copy controls. It defaults to false. Pass `codeHeader={lang => lang === 'js' ? 'JavaScript' : lang}` to customize the label. Unlabeled fences and Headless omit the header.

**@markflowjs/react/highlight · TypeScript**

~~~~ts
import type { MarkflowProps } from './index.js'

export function createHighlight(options?: {
  theme?: 'light' | 'dark'
}): NonNullable<MarkflowProps['renderBlock']>
~~~~
