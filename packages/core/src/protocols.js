// GFM §6.9: micromark recognizes the email portion. Join a literal protocol
// prefix and the optional XMPP resource without touching code or authored links.
function shift(point, size) {
  return { line: point.line, column: point.column + size, offset: point.offset + size }
}

function email(node) {
  const label = node?.children?.[0]?.value
  return node?.type === 'link' && node.children.length === 1 && label &&
    node.url === 'mailto:' + label ? label : null
}

export function joinProtocols(parent, source) {
  if (!parent.children || parent.type === 'link' || parent.type === 'linkReference') return
  const nodes = parent.children
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i]
    joinProtocols(node, source)
    const prefix = nodes[i - 1]
    if (prefix?.type !== 'text' || !prefix.position || !node.position) continue
    const protocol = /\b(mailto:|xmpp:)$/.exec(prefix.value)?.[1]
    const address = email(node)
    if (!protocol || !address) continue
    const start = shift(node.position.start, -protocol.length)
    const base = protocol + address
    if (source.slice(start.offset, node.position.end.offset) !== base) continue

    let url = base
    const resource = protocol === 'xmpp:' &&
      /^\/[a-zA-Z0-9@.]+/.exec(source.slice(node.position.end.offset))?.[0]
    if (resource) {
      // A resource containing @ may itself have been split into a second link.
      let remaining = resource
      let j = i + 1
      while (remaining && nodes[j]) {
        const next = nodes[j]
        const value = next.type === 'text' ? next.value : email(next)
        if (!value) break
        if (remaining.startsWith(value)) {
          remaining = remaining.slice(value.length)
          j++
        } else if (next.type === 'text' && value.startsWith(remaining)) {
          next.value = value.slice(remaining.length)
          if (next.position) next.position.start = shift(next.position.start, remaining.length)
          remaining = ''
        } else break
      }
      if (!remaining) {
        nodes.splice(i + 1, j - i - 1)
        url += resource
      }
    }
    const position = { start, end: shift(start, url.length) }
    node.url = url
    node.position = position
    node.children = [{ type: 'text', value: url, position }]
    prefix.value = prefix.value.slice(0, -protocol.length)
    prefix.position.end = start
    if (!prefix.value) nodes.splice(--i, 1)
  }
}
