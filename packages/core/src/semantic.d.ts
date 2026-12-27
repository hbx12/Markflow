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
