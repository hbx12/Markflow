# Core API

Markflow · npm 0.2.0 · source 0.3.0 · TypeScript and runnable examples · [Reference](index.md)

Use `@markflowjs/core` for GFM by default. Import `@markflowjs/core/commonmark` for the same three operations restricted to CommonMark. Neither path requires React.

## parseDocument

Pass a Markdown string and optional messageId, generation and dialect. Defaults are `document`, 0 and `gfm` on the main entry. Returns a frozen Document at seq 1 with phase finished. Non-string source, invalid revision or unknown dialect throws TypeError.

## createDocument

Pass a nonempty string messageId and a nonnegative safe integer generation, plus optional dialect. Returns an empty streaming Document with seq 0 and diagnostic null. Invalid identity throws TypeError. Keep this object in host state.

## applyInput

Pass the current Document and an Input with matching revision, a positive safe integer seq starting at 1, and a kind. Append and snapshot require text. Finish and cancel need none. Returns the next Document. Nonpositive or unsafe sequence numbers throw RangeError for active matching inputs. Invalid operations throw TypeError.

- Finished or cancelled generations, foreign revisions, older valid events and exact repeats of the last event return the same object.

- Different content at the last sequence sets conflict. A skipped append or finish sets gap. These diagnostics block further append and finish.

- Recover with a newer snapshot, or one at the current sequence during a diagnostic. A newer cancel can also cross gaps. See the [runnable example](stream.md#recover-a-gap).

## Inspect a block

A Block has a stable key within a revision when matched, version, Markdown kind, immutable mdast data and raw source. Span uses UTF-16 offsets, end exclusive. dependsOn and targets connect reference labels to resolved links. open may change, ready can render now, fallback preserves the literal source. A ready block grants no permissions.

## Main declarations

**@markflowjs/core · TypeScript**

~~~~ts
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
~~~~

## CommonMark declarations

This entry defaults to commonmark. Passing a GFM document to its applyInput throws TypeError. Try the [minimal renderer](react.md#minimal-renderer).

**@markflowjs/core/commonmark · TypeScript**

~~~~ts
import type { Document, Revision, Input } from './index.js'

type Options = { dialect?: 'commonmark' }
type CommonDocument = Document & { readonly dialect: 'commonmark' }
export function createDocument(revision: Revision & Options): CommonDocument
export function applyInput(document: CommonDocument, input: Input): CommonDocument
export function parseDocument(source: string, options?: Partial<Revision> & Options): CommonDocument
~~~~
