import type { ReactNode } from 'react'
export function MermaidView(props: {
  render: (source: string) => Promise<string>
  source: string
  palette: Record<'surface'|'text'|'node'|'stroke'|'edge'|'arrow', string>
  zoomLabel: string
  className?: string
  radius?: number
  children?: ReactNode
  waiting?: ReactNode
}): ReactNode
