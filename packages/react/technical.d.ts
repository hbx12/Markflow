import type { MarkflowProps } from './index.js'
type Renderer = NonNullable<MarkflowProps['renderBlock']>
export function technical(options?: {
  footnotes?: { document: MarkflowProps['document']; prefix:string; backLabel?:string }
  slots?: Partial<Record<'alert'|'tabs', Renderer>>
  alerts?: boolean
  tabs?: boolean
  image?: (absoluteHTTPS: string) => boolean
  next?: Renderer
}): Renderer
export function academic(options?: {
  citations?: ReadonlyMap<string,string>
  next?: MarkflowProps['renderText']
}): NonNullable<MarkflowProps['renderText']>
