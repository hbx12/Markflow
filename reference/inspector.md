# Inspector

Markflow · npm 0.2.0 · source 0.3.0 · TypeScript and runnable examples · [Reference](index.md)

Import `createInspector` from `@markflowjs/core/inspector`. It takes no arguments. Each instance holds a local rolling history without message text, IDs, URLs or telemetry.

## Trace one event

Save **inspect.mjs** and run `node inspect.mjs`. Expect applied then 0.

**inspect.mjs**

~~~~js
import { createDocument } from '@markflowjs/core'
import { createInspector } from '@markflowjs/core/inspector'
const trace = createInspector()
const id = { messageId: 'reply', generation: 0 }
trace.applyInput(createDocument(id), { ...id, seq: 1, kind: 'append', text: 'Hello' })
console.log(JSON.parse(trace.exportJSON())[0].outcome)
trace.clear()
console.log(trace.events().length)
~~~~

## Read the measurements

Use the inspector's applyInput in place of [Core applyInput](core.md#applyinput). It records applied, ignored, blocked or error and rethrows input errors. elapsedMs covers the synchronous call with performance.now(), rounded to hundredths and capped at 60,000 ms. React commits, network and paint are outside this interval.

events() returns a frozen snapshot of up to 16 events with at most 20 block states each and an omitted count. exportJSON() serializes the history. clear() empties it without changing the current document.

## TypeScript

**@markflowjs/core/inspector · TypeScript**

~~~~ts
import type { Block, Document, applyInput } from './index.js'

export type InspectorEvent = Readonly<{
  outcome: 'applied' | 'ignored' | 'blocked' | 'error'
  phase: Document['phase'] | 'unknown'
  diagnostic: Document['diagnostic']
  elapsedMs: number
  states: readonly (Block['state'] | 'unknown')[]
  omitted: number
}>

export function createInspector(): Readonly<{
  applyInput: typeof applyInput
  events(): readonly InspectorEvent[]
  exportJSON(): string
  clear(): void
}>
~~~~
