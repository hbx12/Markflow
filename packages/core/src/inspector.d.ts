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
