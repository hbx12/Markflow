import type { ReactElement, ReactNode } from 'react'
import type { Document, Block } from '@markflowjs/core'
import type { SemanticIcon, Diagram, DiagramStep, StepDiagram } from '@markflowjs/core/semantic'

export type CopyKind = 'code' | 'table'
export interface CopyOptions {
  code?: boolean
  table?: boolean
  locale?: 'en' | 'ar'
  labels?: Partial<Record<CopyKind | 'available' | 'copied' | 'earlier' |
    'failed' | 'snapshot' | 'close', string>>
  writeText?: (text: string, kind: CopyKind) => void | Promise<void>
  renderIcon?: (kind: CopyKind, copied: boolean) => ReactNode
}

export type StepControl = 'previous' | 'play' | 'pause' | 'next' | 'restart'
export interface StepOptions {
  locale?: 'ar' | 'en'
  labels?: Partial<Record<StepControl | 'group' | 'manual', string>>
  progress?: (current: number, total: number) => string
  renderIcon?: (control: StepControl) => ReactNode
}

export interface MarkflowProps {
  cancelView?: 'source' | 'markdown'
  steps?: false | StepOptions
  codeHeader?: boolean | ((language: string, block: Block) => ReactNode)
  copy?: boolean | CopyOptions
  document: Document
  headless?: boolean
  renderIcon?: ((icon: SemanticIcon) => ReactNode) | null
  renderDiagram?: ((diagram: Diagram | StepDiagram, step?: DiagramStep) => ReactNode) | null
  renderText?: (value: string, raw: string, defaultText: () => ReactNode) => ReactNode
  renderBlock?: (block: Block, defaultView: () => ReactNode) => ReactNode
}

export function Markflow(props: MarkflowProps): ReactElement
