import type { MarkflowProps } from './index.js'

export function createHighlight(options?: {
  theme?: 'light' | 'dark'
}): NonNullable<MarkflowProps['renderBlock']>
