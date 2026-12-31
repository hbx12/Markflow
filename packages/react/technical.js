import { createElement as h, useState } from 'react'

function Panels({ panels }) {
  const [active, select] = useState(0)
  return h('div', null, panels.map(({title}, index) =>
    h('button', { type:'button', key:index, 'aria-pressed':active === index,
      onClick:()=>select(index) }, title)),
    h('pre', { dir:'auto' }, panels[active].text))
}

// Interpret only completed, explicitly enabled top-level blocks.
export function technical({ alerts = false, tabs = false, image, next } = {}) {
  return (block, view) => {
    const node = block.data
    if (block.state === 'ready') {
      if (alerts && block.kind === 'blockquote') {
        const kind = /^> ?\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\](?:\r?\n|$)/.exec(block.raw)?.[1]
        if (kind) return h('aside', { role:'note', 'data-alert':kind }, view())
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
          return h(Panels, { panels, key:block.raw })
      }
    }
    return next ? next(block, view) : view()
  }
}
