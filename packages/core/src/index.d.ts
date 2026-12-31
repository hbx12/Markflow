import type { RootContent } from 'mdast'
import 'mdast-util-gfm'

type Immutable<T> = { readonly [K in keyof T]: Immutable<T[K]> }
export type Dialect = 'commonmark' | 'gfm'
export type Revision = Readonly<{ messageId: string; generation: number }>
export type Input = Revision & Readonly<{ seq: number } & (
  | { kind: 'append' | 'snapshot'; text: string }
  | { kind: 'finish' | 'cancel' }
)>
export type Span = Readonly<{ start: number; end: number }>
export type Block = Readonly<{
  key: string
  version: number
  span: Span
  state: 'open' | 'ready' | 'fallback'
  kind: RootContent['type']
  data: Immutable<RootContent>
  raw: string
  dependsOn: readonly string[]
  targets: readonly (Readonly<{ url: string; title?: string | null }> | undefined)[]
}>
export type Document = Revision & Readonly<{
  dialect: Dialect
  source: string
  phase: 'streaming' | 'finished' | 'cancelled'
  seq: number
  blocks: readonly Block[]
  diagnostic: 'conflict' | 'gap' | null
}>
export function createDocument(revision: Revision & { dialect?: Dialect }): Document
export function applyInput(document: Document, input: Input): Document
export function parseDocument(source: string, options?: Partial<Revision> & { dialect?: Dialect }): Document
export function assistantSnapshot(document: Document, generation: number, message: {
  id: string
  role: string
  parts: readonly { type: string; text?: unknown }[]
}): Document
