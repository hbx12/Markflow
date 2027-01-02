# Sources & history

Markflow · npm 0.2.0 · source 0.3.0 · TypeScript and runnable examples · [Reference](index.md)

Use `@markflowjs/react/message` for trusted message envelopes. The host defines IDs and supplies public display data. Treat each Markdown part as untrusted.

## MessageView

Pass message and optional channels with matching messageId and generation. Ordered parts use distinct nonblank IDs. Text parts parse separately. sourceId, callId and surfaceId resolve through sources, tools and surfaces maps. Missing, malformed or stale lookups produce unavailable text.

Use renderSource and renderTool to customize live output. Each receives public data and the default React node. Returning null or undefined uses the default. Source URLs must be HTTP or HTTPS without embedded credentials. Tool states are pending, running, complete, error and cancelled. Only public summaries belong here.

## snapshotMessage and ArchivedMessage

snapshotMessage projects a message and optional channels into display parts. Invalid envelope, generation or duplicate part IDs throw TypeError. Redact Markdown and summaries before saving. Pass only a trusted snapshot to ArchivedMessage. The archive has no action callbacks, live registries or tool execution. Diagrams use textual relationships.

Save **archive.mjs** and run `node archive.mjs`. Expect true true for a live citation and a recorded tool state.

**archive.mjs**

~~~~js
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { snapshotMessage, MessageView, ArchivedMessage } from '@markflowjs/react/message'

const id = { messageId: 'reply', generation: 2 }
const message = { ...id, parts: [
  { id: 'p', kind: 'text', markdown: '**رحلة**' },
  { id: 's', kind: 'source', sourceId: 'schedule' },
  { id: 't', kind: 'tool', callId: 'gate' },
  { id: 'r', kind: 'surface', surfaceId: 'seat' }
] }
const channels = { ...id,
  sources: new Map([['schedule', { title: 'Schedule' }]]),
  tools: new Map([['gate', { name: 'Gate', state: 'complete', summary: 'B4' }]]),
  surfaces: new Map([['seat', 'Seat 4A']])
}
const live = renderToStaticMarkup(h(MessageView, { message, channels }))
const snapshot = snapshotMessage(message, channels)
const old = renderToStaticMarkup(h(ArchivedMessage, { snapshot }))
console.log(live.includes('Schedule'), old.includes('Recorded state'))
~~~~

## TypeScript

**@markflowjs/react/message · TypeScript**

~~~~ts
import type { ReactNode } from 'react'
import type { Revision } from '@markflowjs/core'

export type Source = { title: string; url?: string }
export type ToolResult = {
  name: string
  state: 'pending' | 'running' | 'complete' | 'error' | 'cancelled'
  summary?: string
}
type TextPart = { kind: 'text'; markdown: string }
export type Message = Revision & {
  parts: readonly ({ id: string } & (TextPart | { kind: 'source'; sourceId: string }
    | { kind: 'tool'; callId: string } | { kind: 'surface'; surfaceId: string }))[]
}
export type Channels = Revision & {
  sources?: ReadonlyMap<string, Source>
  tools?: ReadonlyMap<string, ToolResult>
  surfaces?: ReadonlyMap<string, string>
}
export type MessageSnapshot = Revision & {
  parts: readonly ({ id: string } & (TextPart | { kind: 'source'; source?: Source }
    | { kind: 'tool'; tool?: ToolResult } | { kind: 'surface'; summary?: string }
    | { kind: 'unavailable' }))[]
}
export function snapshotMessage(message: Message, channels?: Channels): MessageSnapshot
export function MessageView(props: {
  message: Message
  channels?: Channels
  headless?: boolean
  renderSource?: (source: Source, defaultView: ReactNode) => ReactNode
  renderTool?: (tool: ToolResult, defaultView: ReactNode) => ReactNode
}): ReactNode
export function ArchivedMessage(props: { snapshot: MessageSnapshot }): ReactNode
~~~~
