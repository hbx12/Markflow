# Icon library

Markflow · npm 0.2.0 · source 0.3.0 · TypeScript and runnable examples · [Reference](index.md)

Choose a glyph, then copy its text token, diagram or React setup. Size and color preview the surrounding CSS. Edit the label to describe the meaning in your language.

Paste the copied text or diagram in the [playground](https://hbx12.github.io/Markflow/#play) and enable **Icon library**. Turn it off to see the label fallback.

## Install and try

The five built-ins work with [the published starter](start.md). The optional collection requires matching 0.3.0 packages. For source testing run these commands in the repository root, then install the two resulting archives in your React app by absolute path.

**Terminal**

~~~~sh
npm pack ./packages/core ./packages/react
~~~~

**Terminal**

~~~~sh
npm install /path/to/markflowjs-core-0.3.0.tgz /path/to/markflowjs-react-0.3.0.tgz
~~~~

Once 0.3.0 is available on your registry, use the usual install. Verify both versions with `npm ls @markflowjs/core @markflowjs/react`.

**Terminal**

~~~~sh
npm install @markflowjs/core @markflowjs/react
~~~~

## Text and diagrams

Save **Icons.jsx** beside the [starter](start.md#first-render), import `{ Icons }` from `./Icons.jsx` and render `<Icons />`. Expect a camera beside Ready and two labeled nodes. No remote icon service is involved.

**Icons.jsx**

~~~~jsx
import React from 'react'
import { parseDocument } from '@markflowjs/core'
import { Markflow } from '@markflowjs/react'
import { Camera, CloudUpload, createIconRenderer } from '@markflowjs/react/icons'

const renderIcon = createIconRenderer([Camera, CloudUpload])
const doc = parseDocument(`:icon[camera, Photo]: Ready

~~~diagram
{"title":"Upload","direction":"horizontal","nodes":[{"id":"a","label":"Photo","icon":"camera"},{"id":"b","label":"Cloud","icon":"cloud-upload"}],"edges":[{"from":"a","to":"b"}]}
~~~`)

export function Icons() {
  return <Markflow document={doc} renderIcon={renderIcon} />
}
~~~~

Import only approved names. For example, `CloudUpload` maps to `cloud-upload`. The gallery loads all 1,456 additional glyphs on demand. A production bundler can drop unused named exports. Avoid passing an entire namespace to the renderer.

## Labels and overrides

The helper keeps globe, shield, cpu, server and database. Omitted icons fall back to labels. [Diagram](diagram.md) nodes retain text and hide decorative graphics from assistive technology. A repeated adjacent label is decorative in prose. Use CSS color and font-size on the parent for currentColor and 1em. For example, set `.markflow [data-tone=success] { color: teal; font-size: 1.2em }` for `:icon[camera, Photo, success]:`.

Use `iconAliases({camera:['كاميرا']}, renderIcon)` from [extensions](extensions.md) for trusted aliases. To restrict even built-ins, wrap the callback with your own name check and return null on denial. Never construct imports, SVG or actions from a message. Keep the packaged LUCIDE-LICENSE with redistributed graphics (Lucide 1.98.0 ISC and Feather MIT).

## React API

The re-export contains the named glyphs. Each has a canonical name and a render function. Pass a stable array of trusted glyphs to createIconRenderer once.

**@markflowjs/react/icons · TypeScript**

~~~~ts
import type { ReactElement } from 'react'
import type { SemanticIcon } from '@markflowjs/core/semantic'
export * from './glyphs.js'

export interface IconGlyph {
  readonly name: string
  readonly render: () => ReactElement
}
export function createIconRenderer(glyphs: readonly IconGlyph[]): (icon: SemanticIcon) => ReactElement | undefined
~~~~
