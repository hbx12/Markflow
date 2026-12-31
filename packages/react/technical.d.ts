import type { MarkflowProps } from './index.js'
type Renderer = NonNullable<MarkflowProps['renderBlock']>
export function technical(options?: {
  alerts?: boolean
  tabs?: boolean
  image?: (absoluteHTTPS: string) => boolean
  next?: Renderer
}): Renderer
