import type { MarkflowProps } from './index.js'
type Renderer = NonNullable<MarkflowProps['renderBlock']>
export function technical(options?: {
  footnotes?: { document: MarkflowProps['document']; prefix:string; backLabel?:string }
  slots?: Partial<Record<'alert'|'tabs'|'grid'|'details'|'media'|'heading'|'diff'|'definitions', Renderer>>
  alerts?: boolean
  tabs?: boolean|'markdown'
  grid?: boolean
  definitions?:boolean
  diff?:boolean
  sections?:ReturnType<typeof sectionIndex>
  details?: boolean
  media?: ReadonlyMap<string,{kind:'video'|'audio';src:string;label:string}>
  image?: (absoluteHTTPS: string) => boolean
  next?: Renderer
}): Renderer
export function academic(options?: {
  prefix?:string
  wiki?:ReadonlyMap<string,string>
  citations?: ReadonlyMap<string,string>
  next?: MarkflowProps['renderText']
}): NonNullable<MarkflowProps['renderText']>
export function bibliography(citations:ReadonlyMap<string,string>,prefix:string,label?:string):import('react').ReactElement
export function sectionIndex(documents:readonly MarkflowProps['document'][],prefix:string):
  Map<MarkflowProps['document']['blocks'][number],{number:string;id:string}>
