import type { ReactElement } from 'react'
import type { SemanticIcon } from '@markflowjs/core/semantic'
export * from './glyphs.js'

export interface IconGlyph {
  readonly name: string
  readonly render: () => ReactElement
}
export function createIconRenderer(glyphs: readonly IconGlyph[]): (icon: SemanticIcon) => ReactElement | undefined
