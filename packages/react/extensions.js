import { Component, createElement as h, isValidElement } from 'react'
import { builtinGraphic } from './semantic.js'

class Boundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

// Only trusted host factories produce elements. The model never names a DOM
// tag, chooses an import path or supplies React attributes directly.
function guarded(render, data, fallback, key) {
  const element = render(data)
  if (!isValidElement(element)) return fallback
  return h(Boundary, { key, fallback }, element)
}

function record(value) {
  return value && typeof value === 'object' && !Array.isArray(value)
}

function request(block) {
  if (block.kind !== 'code' || block.state !== 'ready' || block.data.lang !== 'component' ||
      block.data.meta || block.data.value.length > 8192 ||
      !/^(?:`{3,}|~{3,})[ \t]*component[ \t]*[\r\n]/.test(block.raw)) return
  const data = JSON.parse(block.data.value)
  if (record(data) && typeof data.component === 'string' && record(data.props) &&
      Number.isSafeInteger(data.version) && Object.keys(data).length === 3) return data
}

function registry(entries) {
  function register(definition, replace) {
    const { kind, id, version, source, render } = definition
    const pattern = kind === 'icon' ? /^[a-z][\w-]*:[a-z][\w-]*$/ :
      kind === 'component' ? /^[a-z][\w-]*\.[a-z][\w-]*$/ : null
    if (!pattern || typeof id !== 'string' || !pattern.test(id) || id.length > 64 ||
        !Number.isSafeInteger(version) || version < 1 || typeof render !== 'function' ||
        typeof source !== 'string' || !source.trim()) throw new TypeError('Invalid extension')
    const previous = entries.get(id)
    if (replace) {
      if (previous?.version !== version) throw new Error('Missing extension or incompatible version: ' + id)
    } else if (previous) {
      throw new Error('Duplicate ' + id + ': ' + previous.source + ' and ' + source)
    }
    const parse = replace ? previous.parse : definition.parse
    if (kind === 'component' && typeof parse !== 'function') throw new TypeError('Missing parser: ' + id)
    const next = new Map(entries)
    next.set(id, { kind, version, source, render, parse, revision: (previous?.revision ?? 0) + 1 })
    return registry(next)
  }

  function renderIcon(icon) {
    const entry = entries.get(icon.name)
    if (entry?.kind !== 'icon') return builtinGraphic(icon.name)
    const label = icon.decorative ? null : h('bdi', null, icon.label)
    try {
      return guarded(entry.render, icon, label, JSON.stringify([icon.name, icon.label, entry.revision]))
    } catch {
      return label
    }
  }

  function renderBlock(block, defaultView) {
    if (block.kind !== 'code' || block.data.lang !== 'component') return defaultView()
    const fallback = defaultView()
    try {
      const data = request(block)
      if (!data) return fallback
      const entry = entries.get(data.component)
      if (entry?.kind !== 'component' || entry.version !== data.version) return fallback
      const props = entry.parse(data.props)
      if (!record(props)) return fallback
      return guarded(entry.render, props, fallback, JSON.stringify([block.raw, entry.revision]))
    } catch {
      return fallback
    }
  }

  // A scope is bound to one host session. A captured handler checks revocation too.
  function scope({allow,locale='en',dir='auto',history=false,aliases={},onAction}={}) {
    if (!Array.isArray(allow)||!allow.every(id=>entries.has(id)) ||
        typeof locale!=='string'||!['auto','rtl','ltr'].includes(dir)||typeof history!=='boolean')
      throw TypeError('Invalid extension scope')
    let active=true
    const visible=new Map()
    for (const id of allow) {
      const entry=entries.get(id)
      if (history && entry.kind==='component') continue
      const context=Object.freeze({locale,dir,history,
        request:entry.kind==='component' && typeof onAction==='function' ?
          value=>active ? onAction(id,value) : undefined : undefined})
      visible.set(id,{...entry,render:data=>entry.render(data,context)})
    }
    for (const [name,values] of Object.entries(aliases)) {
      if (visible.get(name)?.kind!=='icon'||!Array.isArray(values)||values.some(key=>entries.has(key)))
        throw TypeError('Invalid scoped alias')
    }
    const allowed=registry(visible)
    const render=iconAliases(aliases,allowed.props.renderIcon)
    const props=Object.freeze({
      renderIcon:icon=>active?render(icon):null,
      renderBlock:(block,view)=>active?allowed.props.renderBlock(block,view):view()
    })
    return Object.freeze({props,revoke(){active=false}})
  }

  return Object.freeze({
    scope,
    capabilities: Object.freeze(Array.from(entries, ([id,{kind,version}])=>Object.freeze({id,kind,version}))),
    add: definition => register(definition, false),
    replace: definition => register(definition, true),
    props: Object.freeze({ renderIcon, renderBlock }),
  })
}

export function createExtensions() {
  return registry(new Map())
}

// Resolve names only inside a host-owned icon renderer. No component lookup.
export function iconAliases(groups, render = builtin => builtinGraphic(builtin.name)) {
  const names = new Map()
  const valid = value => typeof value === 'string' && /^[\p{L}\p{N}_:.-]{1,64}$/u.test(value)
  for (const [canonical, aliases] of Object.entries(groups)) {
    if (!Array.isArray(aliases)) throw TypeError('Expected icon aliases')
    for (const name of [canonical, ...aliases]) {
      if (!valid(name) || names.has(name)) throw TypeError('Invalid or duplicate icon name')
      names.set(name, canonical)
    }
  }
  return icon => render({ ...icon, name:names.get(icon.name) ?? icon.name }) ?? null
}
