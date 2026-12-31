import type { ReactElement } from 'react'
import type { SemanticIcon } from '@markflowjs/core/semantic'
import type { MarkflowProps } from './index.js'

type Identity = { id: string; version: number; source: string }
type Icon = Identity & { kind: 'icon'; render: (icon: SemanticIcon) => ReactElement | null }
type Card<T> = Identity & { kind: 'component'; render: (data: T) => ReactElement | null }

export interface Extensions {
  readonly capabilities: readonly Readonly<{id:string; kind:"icon"|"component"; version:number}>[]
  add<T extends object>(definition: Icon | (Card<T> & {
    parse: (props: Record<string, unknown>) => T | null
  })): Extensions
  replace<T extends object>(definition: Icon | Card<T>): Extensions
  readonly props: Readonly<Required<Pick<MarkflowProps, 'renderIcon' | 'renderBlock'>>>
}

export function createExtensions(): Extensions

export function iconAliases(groups: Record<string, readonly string[]>,
  render?: (icon: SemanticIcon) => ReactElement | null
): (icon: SemanticIcon) => ReactElement | null
