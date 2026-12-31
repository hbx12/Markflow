# Icons & diagrams

Markflow 0.2.0-rc.0 · Source snapshot · npm examples pinned to 0.1.0 · [Reference](index.md)

The full renderer recognizes icons in prose and validated diagram fences. Use `@markflowjs/core/semantic` to inspect the same data outside React.

## iconParts

Pass decoded text and its original Markdown slice. The result mixes strings and SemanticIcon objects. Write `:icon[globe, World, success]:`. Label defaults to name. Tones are info, success, warning and danger. A following repeated label makes the icon decorative. Escaped or invalid syntax remains text.

Built-ins are globe, server, database, cpu and shield. Unknown names fall back to labels. Use [extensions](extensions.md) for custom names.

## readDiagram

Pass a ready top-level diagram code block with no metadata. The default accepts a simple graph. Invalid input returns undefined and the default renderer keeps readable code. Try this Markdown.

**path.md**

~~~~md
~~~diagram
{
  "title": "Request",
  "direction": "horizontal",
  "nodes": [
    {"id":"a","label":"Browser","icon":"globe"},
    {"id":"b","label":"Server","icon":"server"}
  ],
  "edges": [{"from":"a","to":"b"}]
}
~~~
~~~~

Expect one edge from Browser to Server. This static diagram has no playback controls.



## Step diagrams

In the [React starter](start.md), save **Steps.jsx** next to main.jsx. Import `{ Steps }` from `./Steps.jsx` and replace the Markflow element with `<Steps />`. Press تقدم to move from Browser to Server and verify 2 / 2. [Try the step player](https://hbx12.github.io/Markflow/#experiments/diagram).

**Steps.jsx**

~~~~jsx
import React from 'react'
import { parseDocument } from '@markflowjs/core'
import { Markflow } from '@markflowjs/react'
import '@markflowjs/react/theme.css'

const graph = {
  version: 'D2', title: 'مسار الطلب', direction: 'horizontal',
  nodes: [{ id: 'a', label: 'Browser' }, { id: 'b', label: 'Server' }],
  edges: [{ from: 'a', to: 'b' }],
  steps: [
    { id: 'send', focus: ['a'], text: 'أرسل الطلب' },
    { id: 'read', focus: ['b'], text: 'اقرأ الرد' }
  ]
}
const doc = parseDocument('~~~diagram\n' + JSON.stringify(graph) + '\n~~~')
const options = {
  locale: 'ar',
  labels: { next: 'تقدم', restart: 'من البداية' },
  progress: (current, total) => current + ' / ' + total,
  renderIcon: key => key === 'next' ? '←' : undefined
}
export function Steps() {
  return <section dir="rtl" lang="ar">
    <Markflow document={doc} steps={options} />
  </section>
}
~~~~

Pass `{ steps: true }` for D2. Save **diagram.mjs** and run `node diagram.mjs` for 2 and World. React provides step navigation. Automatic playback stops under reduced motion. Pass renderDiagram or renderIcon as null for a text alternative.

Use `<Markflow document={doc} steps={ { locale: 'ar', labels: { next: 'تقدم' } } } />`. The default locale is English. Override previous, next, play, pause, restart, group and manual with labels. Use progress(current, total) for the one-based counter and renderIcon(control) for decorative glyphs. Use `steps={false}` for a static graph with ordered instructions. To replace the whole player, intercept the block with renderBlock and return a trusted host component.

**diagram.mjs**

~~~~js
import { parseDocument } from '@markflowjs/core'
import { readDiagram, iconParts } from '@markflowjs/core/semantic'

const graph = {
  version: 'D2', title: 'Request', direction: 'horizontal',
  nodes: [{ id: 'a', label: 'Browser' }, { id: 'b', label: 'Server' }],
  edges: [{ from: 'a', to: 'b' }],
  steps: [
    { id: 'send', focus: ['a'], text: 'Send' },
    { id: 'receive', focus: ['b'], text: 'Receive' }
  ]
}
const doc = parseDocument('~~~diagram\n' + JSON.stringify(graph) + '\n~~~')
console.log(readDiagram(doc.blocks[0], { steps: true }).steps.length)
const text = ':icon[globe, World]:'
console.log(iconParts(text, text).find(part => typeof part !== 'string').label)
~~~~

## Limits

The candidate uses the optional MermaidView adapter with a site-provided engine. In **site/Experiments.jsx**, pass a trusted palette to Flow, for example `palette={ { ...palette, stroke: '#126659', arrow: '#126659' } }`. The adapter accepts six-digit hex colors for surface, node, stroke, text, edge and arrow. Keep colors outside Markdown. The experiment lets you try your own accent and corners.

[Try the optional Mermaid adapter](https://hbx12.github.io/Markflow/#experiments/mermaid). It accepts one closed mermaid fence of up to 2,048 UTF-16 units with up to 24 simple flowchart edges. Disable the site adapter to inspect the source. Directives, URLs and arbitrary styles stay unsupported. The host redraws the sanitized image on color changes.

The JSON body is limited to 32 KiB and eight nesting levels. Use 1–24 unique nodes, up to 48 edges with known endpoints and no groups beyond an empty list. IDs allow 1–64 Unicode letters or numbers and underscore, colon, dot or hyphen. Labels are nonblank, up to 256 UTF-16 units, without control or bidi override characters. D2 needs 1–48 unique steps with text and distinct existing node IDs in each nonempty focus list.

**@markflowjs/core/semantic · TypeScript**

~~~~ts
import type { Block } from './index.js'

export type SemanticIcon = { name: string; label: string; tone?: string; decorative: boolean }
export type DiagramStep = { id: string; focus: string[]; text: string }
export type Diagram = {
  title: string
  direction: 'horizontal' | 'vertical'
  nodes: { id: string; label: string; icon?: string }[]
  edges: { from: string; to: string; bidirectional?: boolean }[]
  groups?: never[]
}
export function readDiagram(block: Block): Diagram | undefined
export type StepDiagram = Diagram & { version: 'D2'; steps: DiagramStep[] }
export function readDiagram(block: Block, options: { steps: boolean }): Diagram | StepDiagram | undefined
export function iconParts(value: string, raw: string): (string | SemanticIcon)[]
~~~~

## Optional engines

Candidate only. Lazy-load the host wrapper as in [math](https://hbx12.github.io/Markflow/#experiments/math) and [flowcharts](https://hbx12.github.io/Markflow/#experiments/mermaid). Pass the KaTeX module to MathView from `@markflowjs/react/math` as engine. Up to 512 TeX characters become filtered MathML in the browser. Pass an async function returning SVG from a trusted, strict Mermaid instance to MermaidView from `@markflowjs/react/mermaid`. Use six-digit hex colors. Supply the original fence as children for fallback. Neither module installs an engine.

**@markflowjs/react/math · TypeScript**

~~~~ts
import type { ReactNode } from 'react'
export function MathView(props: {
  engine: { renderToString(source: string, options: object): string }
  source: string
  display?: boolean
  children?: ReactNode
}): ReactNode
export function FormulaEditor(props:{
  engine:Parameters<typeof MathView>[0]['engine'];source:string;onChange:(source:string)=>void
  label:string;invalidLabel:string
}):import('react').ReactElement
~~~~

**@markflowjs/react/mermaid · TypeScript**

~~~~ts
import type { ReactNode } from 'react'
export function MermaidView(props: {
  render: (source: string) => Promise<string>
  source: string
  palette: Record<'surface'|'text'|'node'|'stroke'|'edge'|'arrow', string>
  zoomLabel: string
  className?: string
  radius?: number
  children?: ReactNode
  waiting?: ReactNode
}): ReactNode
~~~~
