# React API

Markflow 0.2.0-rc.0 · Unpublished source · npm starters use 0.1.0 · [Reference](index.md)

Import `Markflow` from `@markflowjs/react`. It takes a required Document and returns a React element. Use React 19 with the matching Core peer. A raw Markdown string must go through [parseDocument](core.md#parsedocument) first.

## Props and defaults

Headless keeps React, semantic rendering and selection handling. It also omits the code header. Set `steps={false}` for static D2 instructions. [Choose labels and icons](diagram.md#step-diagrams) independently of copy labels. Basic only exposes document, headless, renderBlock and renderText in 0.1.0. The candidate also accepts [cancelView](stream.md#keep-reading-after-cancel).

- **headless** defaults to false. Set it to true to remove the wrapper and built-in copy controls. **copy** defaults to off. See [copy options](copy.md).

- **renderBlock** receives a top-level Block and a zero-argument function returning its standard view. Return a React node or null to hide it. **renderText** receives decoded text, its raw slice and the default view. It skips links, code and groups with raw HTML.

- **renderIcon** receives a SemanticIcon. **renderDiagram** receives a validated diagram and optional current step. Omit them for built-in graphics or pass null for text. These callbacks are trusted host code. Keep them pure and handle errors in your app.

## Minimal renderer

Pair `@markflowjs/react/basic` with `@markflowjs/core/commonmark`. Save **basic.mjs** and run `node basic.mjs`. The resulting paragraph keeps both pairs of tildes. The basic renderer has no semantic graphics, copy controls or selection restoration.

**basic.mjs**

~~~~js
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { parseDocument } from '@markflowjs/core/commonmark'
import { Markflow } from '@markflowjs/react/basic'

const document = parseDocument('~~later~~')
console.log(renderToStaticMarkup(createElement(Markflow, { document, headless: true })))
~~~~

## Main declarations

**@markflowjs/react · TypeScript**

~~~~ts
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
~~~~

## Basic declarations

**@markflowjs/react/basic · TypeScript**

~~~~ts
import type { ReactElement } from 'react'
import type { MarkflowProps } from './index.js'

export type BasicProps = Pick<MarkflowProps, 'document' | 'headless' | 'cancelView' | 'renderBlock' | 'renderText'>
export function Markflow(props: BasicProps): ReactElement
~~~~

## Stylesheet

The `@markflowjs/react/theme.css` entry is a stylesheet imported by the host. It adds no JS exports. Omit it for server-only output. See [styling](styles.md).
