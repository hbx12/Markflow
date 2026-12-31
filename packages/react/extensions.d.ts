import type { ReactElement } from 'react'
import type { SemanticIcon } from '@markflowjs/core/semantic'
import type { MarkflowProps } from './index.js'

export type ExtensionContext = Readonly<{
  locale:string; dir:'rtl'|'ltr'|'auto'; history:boolean
  request?: (value:unknown)=>unknown
}>
type Identity = { id: string; version: number; source: string }
type Icon = Identity & { kind: 'icon'; render: (icon: SemanticIcon, context?:ExtensionContext) => ReactElement | null }
type Card<T> = Identity & { kind: 'component'; render: (data: T, context?:ExtensionContext) => ReactElement | null }

export interface Extensions {
  readonly capabilities: readonly Readonly<{id:string; kind:"icon"|"component"; version:number}>[]
  add<T extends object>(definition: Icon | (Card<T> & {
    parse: (props: Record<string, unknown>) => T | null
  })): Extensions
  replace<T extends object>(definition: Icon | Card<T>): Extensions
  scope(options:{
    allow:readonly string[]; locale?:string; dir?:'rtl'|'ltr'|'auto'; history?:boolean
    aliases?:Record<string,readonly string[]>
    onAction?:(id:string,value:unknown)=>unknown
  }):{readonly props:Extensions['props']; revoke():void}
  readonly props: Readonly<Required<Pick<MarkflowProps, 'renderIcon' | 'renderBlock'>>>
}

export function createExtensions(): Extensions

export function iconAliases(groups: Record<string, readonly string[]>,
  render?: (icon: SemanticIcon) => ReactElement | null
): (icon: SemanticIcon) => ReactElement | null
