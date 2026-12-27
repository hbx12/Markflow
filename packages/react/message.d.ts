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
