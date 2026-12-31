import { createElement as h, useState, useId } from 'react'

import { parseDocument } from '@markflowjs/core'
import { Markflow as Basic } from './basic.js'

// Deliberately no recursive extensions, HTML, network or host components.
function richBody(text) {
  try { return h(Basic,{document:parseDocument(text),headless:true}) }
  catch { return h('pre',{dir:'auto'},text) }
}

function Panels({ panels, rich }) {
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
    panels.map(({text},index)=>h(rich?'div':'pre',{key:index,dir:'auto',role:'tabpanel',hidden:index!==active,
      tabIndex:0,id:id+'-panel-'+index,'aria-labelledby':id+'-tab-'+index},index===active?(rich?richBody(text):text):null)))
}

// Interpret only completed, explicitly enabled top-level blocks.
export function technical({ alerts = false, tabs = false, grid = false, details = false, definitions = false, diff = false, sections, media, image, next, footnotes, slots = {} } = {}) {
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
      if (block.kind==='heading' && sections?.has(block)) {
        const {id,number}=sections.get(block)
        return slot('heading',()=>h('div',{id,tabIndex:-1,'data-section':number},
          h('bdi',null,number),view()))
      }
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
      if (block.kind==='code' && !node.meta && node.value.length<=8192) {
        if (definitions && node.lang==='definitions') {
          const pairs=node.value.split(/\r?\n/).map(line=>line.split(' :: '))
          if (pairs.length<=64 && pairs.every(pair=>pair.length===2&&pair.every(s=>s.trim())))
            return slot('definitions',()=>h('dl',null,pairs.flatMap(([term,meaning],i)=>[
              h('dt',{key:i+'t',dir:'auto'},term),h('dd',{key:i+'d',dir:'auto'},meaning)])))
        }
        if (diff && node.lang==='diff') {
          const lines=node.value.split(/(\r\n?|\n)/)
          if (lines.length<=1023) return slot('diff',()=>h('pre',{dir:'ltr'},h('code',null,
            lines.map((line,i)=>h(/^(?:--- |\+\+\+ )/.test(line)?'span':line.startsWith('+')?'ins':
              line.startsWith('-')?'del':'span',{key:i},line)))))
        }
        if (grid && node.lang==='grid') {
          const table=gridView(node.value)
          if (table) return slot('grid',()=>table)
        }
        if (details && node.lang==='details') {
          const [title,...body]=node.value.split(/\r\n?|\n/)
          if (title.trim() && title.length<=96 && body.join('').trim())
            return slot('details',()=>h('details',null,h('summary',{dir:'auto'},title),richBody(body.join('\n'))))
        }
        if (media && ['video','audio'].includes(node.lang) && /^[a-z][a-z0-9-]{0,63}$/.test(node.value)) {
          const item=media.get(node.value)
          if (item && item.kind===node.lang && typeof item.label==='string' && item.label.trim()) {
            try {
              const url=new URL(item.src)
              if (url.protocol==='https:' && !url.username && !url.password)
                return slot('media',()=>h('figure',null,h(item.kind,{src:url.href,controls:true,
                  preload:'none','aria-label':item.label,style:{maxWidth:'100%'}}),h('figcaption',null,item.label)))
            } catch { /* Invalid host URL preserves source. */ }
          }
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
          return slot('tabs',()=>h(Panels, { panels, rich:tabs==='markdown', key:block.raw }))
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

// Pipe cells, fixed separator widths, no spans or implicit Markdown.
function gridView(text) {
  const lines=text.split(/\r\n?|\n/)
  const border=lines.shift()
  if (!/^\+(?:-{1,80}\+){1,16}$/.test(border)) return null
  const widths=border.slice(1,-1).split('+').map(cell=>cell.length)
  const rows=[]
  let cells
  for (const line of lines) {
    if (line===(rows.length?border:border.replaceAll('-','='))) {
      if (!cells || rows.length>=101) return null
      rows.push(cells)
      cells=null
    } else {
      if (!line.startsWith('|')||!line.endsWith('|')) return null
      const fields=line.slice(1,-1).split('|')
      if (fields.length!==widths.length||fields.some((v,i)=>Array.from(v).length!==widths[i])) return null
      cells=fields.map((v,i)=>cells?cells[i]+'\n'+v.trim():v.trim())
    }
  }
  if (cells||rows.length<2) return null
  function row(fields,index) {
    return h('tr',{key:index},fields.map((value,i)=>h(index?'td':'th',
      {key:i,dir:'auto',scope:index?undefined:'col',style:{whiteSpace:'pre-line'}},value)))
  }
  return h('div',{'data-markflow-table':'',tabIndex:0,style:{overflowX:'auto'}},
    h('table',null,h('thead',null,row(rows[0],0)),h('tbody',null,rows.slice(1).map((r,i)=>row(r,i+1)))))
}

const keyPattern=/^[A-Za-z][\w.-]{0,63}$/
function checkPrefix(prefix) {
  if (typeof prefix!=='string'||!keyPattern.test(prefix)) throw TypeError('Invalid reference prefix')
}

export function bibliography(citations,prefix,label='References') {
  checkPrefix(prefix)
  return h('section',{'aria-label':label},h('h2',null,label),h('ol',null,
    Array.from(citations,([id,text])=>keyPattern.test(id)&&typeof text==='string'&&text?
      h('li',{key:id,id:prefix+'-cite-'+id,tabIndex:-1,dir:'auto'},text):null)))
}

// Only single-node prose is eligible. Never reinterpret decoded escapes or entities.
export function academic({citations = new Map(),prefix,wiki=new Map(),next} = {}) {
  if (prefix!==undefined) checkPrefix(prefix)
  const labels = new Map(citations)
  const links = new Map(wiki)
  return (text,raw,view)=>{
    const fallback=()=>next?next(text,raw,view):view()
    if (text!==raw||text.length>8192||text.includes(':icon[')) return fallback()
    const pattern=/==([^=\r\n]{1,256})==|\^([^\s^]{1,48})\^|\[@([A-Za-z][\w.-]{0,63})\]|\[\[([^\[\]\r\n]{1,96})\]\]/g
    let start=0
    const parts=[]
    for (const match of text.matchAll(pattern)) {
      const [,mark,power,key,page]=match
      const content=mark??power??page??labels.get(key)
      if (typeof content!=='string'||!content) continue
      const target=page && links.get(page)
      if (page && (typeof target!=='string'||!keyPattern.test(target))) continue
      const id=page?target:key&&prefix?prefix+'-cite-'+key:null
      const body=page?content:h(mark?'mark':power?'sup':'cite',{key:match.index},content)
      parts.push(text.slice(start,match.index),id?h('a',{key:match.index,href:'#'+id,'data-markflow-ref':''},body):body)
      start=match.index+match[0].length
    }
    return start?[...parts,text.slice(start)]:fallback()
  }
}

// One ordered set of already-parsed documents. No path lookup or file access.
export function sectionIndex(documents,prefix) {
  checkPrefix(prefix)
  const sections=new Map()
  const stack=[]
  for (const document of documents) {
    if (document.phase!=='finished') continue
    for (const block of document.blocks) {
      if (block.kind!=='heading'||block.state!=='ready') continue
      if (sections.has(block)) throw RangeError('Repeated document')
      const depth=block.data.depth
      while (stack.length && stack.at(-1).depth>depth) stack.pop()
      if (stack.at(-1)?.depth===depth) stack.at(-1).index++
      else stack.push({depth,index:1})
      const number=stack.map(level=>level.index).join('.')
      sections.set(block,{number,id:prefix+'-section-'+(sections.size+1)})
    }
  }
  return sections
}
