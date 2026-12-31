import { createElement, useSyncExternalStore } from 'react'

// Rebuild a small MathML vocabulary as React nodes. No HTML, links or styles.
const allowed = new Set(('math semantics mrow mi mn mo ms mtext mspace mfrac msqrt mroot ' +
  'msub msup msubsup munder mover munderover mtable mtr mtd mpadded mstyle menclose ' +
  'mphantom mmultiscripts mprescripts none').split(' '))

function clean(node, key) {
  if (node.nodeType === 3) return node.data
  if (node.localName === 'annotation') return null
  if (!allowed.has(node.localName)) throw new Error('Unsupported MathML')
  const props = { key }
  for (const attr of node.attributes) {
    if (/^(display|mathvariant|stretchy|fence|separator|accent|accentunder|displaystyle|scriptlevel|linethickness|columnalign|rowalign|lspace|rspace|width|height|depth|notation)$/.test(attr.name)) {
      props[attr.name] = attr.value
    }
  }
  return createElement(node.localName, props, Array.from(node.childNodes, clean))
}

// Hydration must start with the same inert source rendered on the server.
const subscribe=()=>()=>{}
const client=()=>typeof DOMParser!=='undefined'
const server=()=>false

export function MathView({ engine, source, display, children = source }) {
  const ready=useSyncExternalStore(subscribe,client,server)
  if (!ready || typeof source !== 'string' || source.length > 512) return children
  try {
    let blocked = false
    const markup = engine.renderToString(source, {
      output: 'mathml', displayMode: display, strict: 'error', throwOnError: true,
      trust: () => {
        blocked = true
        return false
      },
      maxExpand: 150, maxSize: 10, macros: {},
    })
    if (blocked) return children
    const math = new DOMParser().parseFromString(markup, 'application/xml').querySelector('math')
    return clean(math, 0)
  } catch {
    return children
  }
}

// Controlled TeX input. The host owns changes and decides what to persist or copy.
export function FormulaEditor({engine,source,onChange,label,invalidLabel}) {
  if (typeof source!=='string'||typeof onChange!=='function') throw TypeError('Expected controlled TeX input')
  return createElement('div',{'data-formula-editor':''},
    createElement('label',null,label,createElement('textarea',{value:source,dir:'ltr',maxLength:512,
      spellCheck:false,onChange:event=>onChange(event.target.value)})),
    createElement(MathView,{engine,source,display:true},
      createElement('div',{role:'status'},invalidLabel,createElement('pre',{dir:'ltr'},source))))
}
