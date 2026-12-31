import type { ReactElement } from 'react'
import type { MarkflowProps } from './index.js'

export type BasicProps = Pick<MarkflowProps, 'document' | 'headless' | 'cancelView' | 'renderBlock' | 'renderText'>
export function Markflow(props: BasicProps): ReactElement
