import { createElement as h, Fragment } from 'react'

// Render only known elements. Never pass Markdown attributes through to React.
function safeHref(url) {
  if (!url || /[\u0000-\u0020\\]/.test(url) || url.startsWith('//')) return undefined
  if (/^(?:https?:\/\/|mailto:)/i.test(url)) return url
  return /^[^/?#]*:/.test(url) ? undefined : url
}

function table(node, renderChildren) {
  function row(cells, index, header) {
    return h('tr', { key: index }, node.align.map((align, column) => {
      const cell = cells[column]
      return h(header ? 'th' : 'td', {
        key: column, align: align ?? undefined, scope: header ? 'col' : undefined, dir: 'auto',
      }, cell ? renderChildren(cell) : null)
    }))
  }
  const [head, ...body] = node.children
  return h('table', null,
    h('thead', null, row(head.children, 0, true)),
    h('tbody', null, body.map((item, index) => row(item.children, index, false))))
}

export function markdown(block, renderText, icons, note, reading = false) {
  if (!reading && block.state === 'fallback') return h('pre', { dir: 'auto' }, block.raw)
  let prose = true
  const definitions = new Map(block.dependsOn.map((id, i) => [id, block.targets[i]]))

  function children(node, tight = false, checkbox = null) {
    const previous = prose
    if (node.children.some(child => child.type === 'html')) prose = false
    const result = node.children.map((child, index) =>
      h(Fragment, { key: index }, render(child, tight, index === 0 ? checkbox : null,
        index === 0 && (node.type === 'blockquote' || node.type === 'listItem'))))
    prose = previous
    return result
  }

  function render(node, tight = false, checkbox = null, inheritDirection = false) {
    switch (node.type) {
      case 'definition': return null
      case 'text': {
        if (!prose || !node.position || (!renderText && !(icons && node.value.includes(':icon[')))) return node.value
        const { start, end } = node.position
        const raw = block.raw.slice(start.offset - block.span.start, end.offset - block.span.start)
        const defaultText = () => icons ? icons(node.value, raw) : node.value
        return renderText ? renderText(node.value, raw, defaultText) : defaultText()
      }
      case 'html': return node.value
      case 'paragraph': return tight ? children(node) : h('p', inheritDirection ? null : { dir: 'auto' }, checkbox, children(node))
      case 'heading': return h('h' + node.depth, { dir: 'auto' }, children(node))
      case 'strong': return h('strong', null, children(node))
      case 'emphasis': return h('em', null, children(node))
      case 'delete': return h('del', null, children(node))
      case 'break': return h('br')
      case 'thematicBreak': return h('hr')
      case 'blockquote': return h('blockquote', { dir: 'auto' }, children(node))
      case 'inlineCode': return h('code', { dir: 'ltr' }, node.value)
      case 'code': return h('pre', { dir: 'ltr' },
        h('code', { 'data-language': node.lang ?? undefined }, node.value))
      case 'list': {
        const start = node.ordered && node.start !== 1 ? node.start : undefined
        const compact = !node.spread && !node.children.some(item => item.spread)
        return h(node.ordered ? 'ol' : 'ul', { start }, children(node, compact))
      }
      case 'listItem': {
        const task = typeof node.checked === 'boolean'
          ? h('input', { type: 'checkbox', checked: node.checked, disabled: true }) : null
        const inParagraph = task && !tight && node.children[0]?.type === 'paragraph'
        return h('li', { dir: 'auto' }, inParagraph ? null : task,
          children(node, tight, inParagraph ? task : null))
      }
      case 'link':
      case 'linkReference': {
        const target = node.type === 'link' ? node : definitions.get(node.identifier)
        const href = safeHref(target?.url)
        const previous = prose
        prose = false
        const content = children(node)
        prose = previous
        return href ? h('a', { href, title: target.title }, content) : content
      }
      case 'image':
      case 'imageReference': return node.alt || '[image]'
      case 'table': return table(node, children)
      case 'footnoteReference': return note?.(node) ?? h('sup', null, node.label ?? node.identifier)
      case 'footnoteDefinition': return note?.(node,()=>children(node)) ?? h('aside', null, node.label || node.identifier, ' ', children(node))
      default: return node.value ?? (node.children ? children(node) : null)
    }
  }
  return render(block.data)
}
