# Extension registry

Markflow 0.2.0-rc.0 · Unpublished source · npm starters use 0.1.0 · [Reference](index.md)

`createExtensions()` from `@markflowjs/react/extensions` returns an empty immutable registry. Keep the returned value after each add or replace. Spread registry.props into Markflow to install renderBlock and renderIcon.

## Register and replace

Save **registry.mjs** and run `node registry.mjs`. Expect true true. The replacement changes the gate element from bold to emphasis while retaining the original validator.

**registry.mjs**

~~~~js
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { parseDocument } from '@markflowjs/core'
import { Markflow } from '@markflowjs/react'
import { createExtensions } from '@markflowjs/react/extensions'

const badge = { kind: 'component', id: 'trip.gate', version: 1, source: 'app' }
const base = createExtensions().add({
  ...badge,
  parse: props => Object.keys(props).length === 1 &&
    typeof props.gate === 'string' && /^[A-Z][0-9]{1,2}$/.test(props.gate)
    ? { gate: props.gate } : null,
  render: data => h('b', null, data.gate)
})
const registry = base.replace({ ...badge, render: data => h('em', null, data.gate) })
  .add({ kind: 'icon', id: 'trip:plane', version: 1, source: 'app',
    render: () => h('span', null, '✈') })
const request = { component: 'trip.gate', version: 1, props: { gate: 'B4' } }
const document = parseDocument(':icon[trip:plane, Flight]:\n\n~~~component\n'
  + JSON.stringify(request) + '\n~~~')
const html = renderToStaticMarkup(h(Markflow, { document, ...registry.props }))
console.log(html.includes('✈'), html.includes('<em>B4</em>'))
~~~~

For an icon replacement, call replace with the same kind, id, version and source plus a new render function. Keep the returned registry. [Try an unregistered version](https://hbx12.github.io/Markflow/#experiments/registry).

## Contract

Use namespace.name for a component and namespace:name for an icon. Each segment begins with a lowercase ASCII letter followed by ASCII letters, digits, underscores or hyphens. The full ID is at most 64 characters. Supply a positive safe integer version, nonblank source and render function. Components require parse to return a validated object or null.

Malformed registrations throw TypeError. Duplicate add, missing replacement and version mismatch throw Error. A stable top-level component fence accepts exactly component, version and object props with no metadata and at most 8,192 UTF-16 units in the body. Unknown entries or failing parsers retain code. Never spread model props into React. A client error boundary cannot catch server rendering errors or asynchronous handlers.

## TypeScript

**@markflowjs/react/extensions · TypeScript**

~~~~ts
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
~~~~

## Host aliases

In the candidate, pass `iconAliases({shield:['protection','درع']}, registry.props.renderIcon)` from the same entry to renderIcon. Canonical names and aliases must be unique. The host controls the group and keeps the accessible label.

Inspect registry.capabilities for immutable ID, kind and version entries. Share only approved descriptors with a model. The list does not authorize tools or include callbacks.

## Session scope

For candidate builds call `registry.scope({allow:['trip.gate','trip:plane'],aliases:{'trip:plane':['طائرة']},locale:'ar',dir:'rtl',onAction})`. Spread scope.props on Markflow or compose via `technical({next:scope.props.renderBlock})` and pass the scoped renderIcon separately. Keep the scope stable per session. Only registered IDs may be allowed.

Factories get optional host context as a second argument. Invoke `context?.request?.(value)` only from an explicit user gesture. The host receives the component ID and value and must authorize both. Call `scope.revoke()` before replacing the props or unmounting. It blocks future requests from stale callbacks without undoing existing work. Cancel pending operations separately. Re-render with a new scope and history true for literal component fences. Use ArchivedMessage for stored envelopes. This is a trusted factory contract, not a sandbox.

## One reply only

In the [archive app](preview.md), save **scope.mjs** and run `node scope.mjs`. Expect four true values. Register a validated ranking card and trophy, then change just the trophy in one reply by using local instead of base. Both aliases select the same icon. A duplicate alias throws. A missing registration retains the original label or component fence. If an optional icon import fails, keep the previous registry and do not grant the missing capability. Archive the source, never live callbacks. This SSR example disposes immediately. In the browser revoke on session teardown.

**scope.mjs**

~~~~js
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { parseDocument } from '@markflowjs/core'
import { Markflow } from '@markflowjs/react'
import { createExtensions } from '@markflowjs/react/extensions'

const trophy = {kind:'icon',id:'league:cup',version:1,source:'example'}
const base = createExtensions()
  .add({...trophy,render:() => h('span',null,'Cup')})
  .add({kind:'component',id:'league.rank',version:1,source:'example',
    parse:({rank}) => Number.isSafeInteger(rank) && rank > 0 ? {rank} : null,
    render:({rank}) => h('strong',null,'Rank ',rank)})
const local = base.replace({...trophy,render:() => h('b',null,'Gold')})
const options = {allow:['league:cup','league.rank'],aliases:{'league:cup':['كأس','winner']}}
const document = parseDocument(':icon[كأس, Winner]:\n\n~~~component\n' +
  '{"component":"league.rank","version":1,"props":{"rank":2}}\n~~~')
function show(registry, history=false) {
  const scope = registry.scope({...options, history})
  try { return renderToStaticMarkup(h(Markflow,{document,...scope.props})) }
  finally { scope.revoke() }
}
console.log(show(base).includes('Cup'), show(local).includes('Gold'),
  show(local).includes('Rank 2'), show(local,true).includes('league.rank'))
~~~~

To change only table headers, prefer host CSS such as `.reply [data-markflow-table] th { text-align: start }`. For different header markup handle the entire table in renderBlock and delegate other blocks to view(). There is no dedicated header slot. A custom table owns its copy and overflow controls. For block-specific composition see [technical slots](formats.md#return-links-and-slots).

## Local add-on

In the [archive app](preview.md) save both files and run `node addon.mjs`. Expect true true true for the registered gate, version mismatch and removal. This separate host module uses the public registry. It demonstrates a local integration, not an external contributor test. See [model instructions](readers.md#instructions-for-a-model).

**gate-addon.mjs**

~~~~js
// An application module, installed by the host. No registry mutation on import.
import { createElement as h } from 'react'

export function installGate(registry) {
  return registry.add({
    kind:'component', id:'airport.gate', source:'airport-demo', version:1,
    parse: props => Object.keys(props).length === 1 &&
      typeof props.gate === 'string' && /^[A-Z][0-9]{1,2}$/.test(props.gate)
        ? {gate:props.gate} : null,
    render: ({gate}) => h('bdi', {dir:'ltr'}, gate)
  })
}
~~~~

**addon.mjs**

~~~~js
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { parseDocument } from '@markflowjs/core'
import { Markflow } from '@markflowjs/react'
import { createExtensions } from '@markflowjs/react/extensions'
import { installGate } from './gate-addon.mjs'

const base = createExtensions()
const active = installGate(base)
function show(registry, version) {
  const request = {component:'airport.gate',version,props:{gate:'B4'}}
  const document = parseDocument('~~~component\n'+JSON.stringify(request)+'\n~~~')
  return renderToStaticMarkup(createElement(Markflow,{document,...registry.props}))
}
console.log(show(active,1).includes('<bdi dir="ltr">B4</bdi>'),
  show(active,2).includes('<pre'), show(base,1).includes('<pre'))
~~~~
