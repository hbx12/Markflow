import { createElement as h, useState, useId } from 'react'

function Panels({ panels }) {
  const [active, select] = useState(0)
  const id = useId()
  function move(event,index) {
    const last = panels.length-1
    const rtl = getComputedStyle(event.currentTarget).direction==='rtl'
    const step = rtl ? -1 : 1
    const target = {Home:0,End:last,ArrowRight:index+step,ArrowLeft:index-step}[event.key]
    if (!Number.isInteger(target)) return
    event.preventDefault()
    const next = (target+panels.length)%panels.length
    select(next)
    event.currentTarget.parentNode.children[next].focus()
  }
  return h('div', null,
    h('div',{role:'tablist','aria-label':panels.map(p=>p.title).join(' / ')},panels.map(({title}, index) =>
      h('button', { type:'button', key:index, role:'tab', id:id+'-tab-'+index,
        'aria-controls':id+'-panel-'+index, 'aria-selected':active===index,
        tabIndex:active===index?0:-1, onKeyDown:e=>move(e,index), onClick:()=>select(index) }, title))),
    panels.map(({text},index)=>h('pre',{key:index,dir:'auto',role:'tabpanel',hidden:index!==active,
      tabIndex:0,id:id+'-panel-'+index,'aria-labelledby':id+'-tab-'+index},index===active?text:null)))
}

// Interpret only completed, explicitly enabled top-level blocks.
export function technical({ alerts = false, tabs = false, image, next, footnotes, slots = {} } = {}) {
  const note = footnotes && notes(footnotes)
  return (block, defaultView) => {
    const view = note ? ()=>defaultView(note) : defaultView
    function slot(name, fallback) {
      const render = Object.hasOwn(slots,name) && slots[name]
      if (typeof render !== 'function') return fallback()
      try { return render(block,fallback) } catch { return fallback() }
    }
    const node = block.data
    if (block.state === 'ready') {
      if (alerts && block.kind === 'blockquote') {
        const kind = /^> ?\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\](?:\r?\n|$)/.exec(block.raw)?.[1]
        if (kind) return slot('alert',()=>h('aside', { role:'note', 'data-alert':kind }, view()))
      }
      if (image && block.kind === 'paragraph' && node.children.length === 1) {
        const item = node.children[0]
        if (item.type === 'image' && /^https:\/\//i.test(item.url)) {
          try {
            const url = new URL(item.url)
            if (!url.username && !url.password && image(url.href) === true)
              return h('img', { src:url.href, alt:item.alt ?? '', loading:'lazy', referrerPolicy:'no-referrer' })
          } catch { /* Invalid URL or policy failure keeps the original fallback. */ }
        }
      }
      if (tabs && block.kind === 'code' && node.lang === 'tabs' && !node.meta &&
          node.value.length <= 8192 && node.value.startsWith(':: ')) {
        const parts = node.value.split(/^:: /m).slice(1)
        const panels = parts.map(part => {
          const [title,...lines] = part.split(/\r\n?|\n/)
          return { title:title.trim(), text:lines.join('\n') }
        })
        if (panels.length >= 2 && panels.length <= 8 &&
            panels.every(p => p.title && p.title.length <= 64 && p.text.trim()))
          return slot('tabs',()=>h(Panels, { panels, key:block.raw }))
      }
    }
    return next ? next(block, view) : view()
  }
}

// Build an index for one immutable document. Pass a stable unique prefix per message.
function notes({document,prefix,backLabel='Back to reference'}) {
  if (!/^[A-Za-z][A-Za-z0-9_-]{0,63}$/.test(prefix) || typeof prefix!=='string')
    throw TypeError('Invalid note prefix')
  const definitions = new Map(), references = new Map(), ids = new WeakMap()
  function visit(node, linked=false) {
    if (node.type==='footnoteDefinition' && !definitions.has(node.identifier))
      definitions.set(node.identifier,{node,id:prefix+'-note-'+definitions.size})
    if (node.type==='footnoteReference' && !linked) {
      const group = references.get(node.identifier) ?? []
      group.push(node)
      references.set(node.identifier,group)
    }
    for (const child of node.children ?? []) visit(child,linked || ['link','linkReference'].includes(node.type))
  }
  for (const block of document.blocks) if (block.state==='ready') visit(block.data)
  for (const [key,{id}] of definitions)
    references.get(key)?.forEach((ref,i)=>ids.set(ref,id+'-ref-'+i))
  return (node,content)=>{
    const entry = definitions.get(node.identifier)
    if (!entry) return null
    if (ids.has(node)) return h('sup',null,h('a',{id:ids.get(node),href:'#'+entry.id,
      role:'doc-noteref'},node.label ?? node.identifier))
    if (entry.node===node) return h('aside',{id:entry.id,tabIndex:-1},node.label ?? node.identifier,' ',content(),
      references.get(node.identifier)?.map((ref,i)=>h('a',{key:i,href:'#'+ids.get(ref),
        role:'doc-backlink','aria-label':backLabel+' '+(i+1)},'↩'+(i+1))))
    return null
  }
}

// Only single-node prose is eligible. Never reinterpret decoded escapes or entities.
export function academic({citations = new Map(),next} = {}) {
  const labels = new Map(citations)
  return (text,raw,view)=>{
    const fallback=()=>next?next(text,raw,view):view()
    if (text!==raw||text.length>8192||text.includes(':icon[')) return fallback()
    const pattern=/==([^=\r\n]{1,256})==|\^([^\s^]{1,48})\^|\[@([A-Za-z][\w.-]{0,63})\]/g
    let start=0
    const parts=[]
    for (const match of text.matchAll(pattern)) {
      const [,mark,power,key]=match
      const content=mark??power??labels.get(key)
      if (typeof content!=='string'||!content) continue
      parts.push(text.slice(start,match.index),h(mark?'mark':power?'sup':'cite',{key:match.index},content))
      start=match.index+match[0].length
    }
    return start?[...parts,text.slice(start)]:fallback()
  }
}
