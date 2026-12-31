// Only fixed HTML tags and attributes. Model data never becomes markup, a
// custom element name, an image request or a handler.
function allowed(url) {
  if (typeof url !== 'string' || !url || /[\u0000-\u0020\\]/.test(url) || url.startsWith('//')) return false
  return /^(?:https?:\/\/|mailto:)/i.test(url) || !/^[^/?#]*:/.test(url)
}

function render(doc, block) {
  const refs = new Map(block.dependsOn.map((key,i) => [key,block.targets[i]]))
  const text = value => doc.createTextNode(value)
  function element(tag, dir, ...items) {
    const el = doc.createElement(tag)
    if (dir) el.dir = dir
    for (const item of items) el.append(item)
    return el
  }
  function group(tag, node, dir) {
    const el = element(tag, dir)
    for (const child of node.children) el.append(view(child))
    return el
  }
  function row(node, header, align) {
    const tr = element('tr')
    for (const [i, alignment] of align.entries()) {
      const cell = node.children[i]
      const tag = header ? 'th' : 'td'
      const td = cell ? group(tag, cell, 'auto') : element(tag)
      if (header) td.scope = 'col'
      if (alignment) td.align = alignment
      tr.append(td)
    }
    return tr
  }
  function view(node) {
    switch (node.type) {
      case 'definition': return text('')
      case 'text': case 'html': return text(node.value)
      case 'heading': return group(['','h1','h2','h3','h4','h5','h6'][node.depth], node, 'auto')
      case 'paragraph': return group('p', node, 'auto')
      case 'strong': return group('strong', node)
      case 'emphasis': return group('em', node)
      case 'delete': return group('del', node)
      case 'blockquote': return group('blockquote', node, 'auto')
      case 'break': return element('br')
      case 'thematicBreak': return element('hr')
      case 'inlineCode': return element('code', 'ltr', node.value)
      case 'code': return element('pre', 'ltr', element('code', 'ltr', node.value))
      case 'list': {
        const list = group(node.ordered ? 'ol' : 'ul', node, 'auto')
        if (node.ordered && node.start != null) list.start = node.start
        return list
      }
      case 'listItem': {
        const item = group('li', node, 'auto')
        if (node.checked != null) item.prepend(node.checked ? '[x] ' : '[ ] ')
        return item
      }
      case 'image': case 'imageReference': return text(node.alt || '[image]')
      case 'link': case 'linkReference': {
        const href = node.type === 'link' ? node.url : refs.get(node.identifier)?.url
        if (!allowed(href)) return group('span', node)
        const link = group('a', node)
        link.setAttribute('href', href)
        return link
      }
      case 'table': {
        const [head,...rows] = node.children
        const body = element('tbody')
        for (const child of rows) body.append(row(child, false, node.align))
        return element('table','auto',element('thead',null,row(head,true,node.align)),body)
      }
      default: return text(block.raw.slice(node.position.start.offset - block.span.start,
        node.position.end.offset - block.span.start))
    }
  }
  return view(block.data)
}

export function mountMarkdown(root) {
  let previous
  return document => {
    const same = previous && document.messageId === previous.messageId &&
      document.generation === previous.generation && document.dialect === previous.dialect
    // Keep unchanged nodes in place, including across cancellation. Recheck
    // resolved targets when a later definition changes an earlier block.
    if (!same) root.replaceChildren()
    for (const [i,block] of document.blocks.entries()) {
      const old = root.childNodes[i]
      if (same && old && previous.blocks[i] === block) continue
      const next = render(root.ownerDocument, block)
      if (!old) root.append(next)
      else if (!old.isEqualNode(next)) old.replaceWith(next)
    }
    while (root.childNodes.length > document.blocks.length) root.lastChild.remove()
    previous = document
  }
}
