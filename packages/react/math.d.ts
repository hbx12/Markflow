import type { ReactNode } from 'react'
export function MathView(props: {
  engine: { renderToString(source: string, options: object): string }
  source: string
  display?: boolean
  children?: ReactNode
}): ReactNode
