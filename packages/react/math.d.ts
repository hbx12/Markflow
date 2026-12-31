import type { ReactNode } from 'react'
export function MathView(props: {
  engine: { renderToString(source: string, options: object): string }
  source: string
  display?: boolean
  children?: ReactNode
}): ReactNode
export function FormulaEditor(props:{
  engine:Parameters<typeof MathView>[0]['engine'];source:string;onChange:(source:string)=>void
  label:string;invalidLabel:string
}):import('react').ReactElement
