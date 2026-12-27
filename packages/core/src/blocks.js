import { fromMarkdown } from 'mdast-util-from-markdown'

function freezeTree(node) {
  if (node && typeof node === 'object' && !Object.isFrozen(node)) {
    for (const child of Object.values(node)) freezeTree(child)
    Object.freeze(node)
  }
  return node
}

// A parser may close a missing fence at EOF. Only the source proves closure.
function blockState(node, raw, tail, last, phase) {
  if (phase === 'cancelled') return 'fallback'
  const finished = phase === 'finished'
  const fence = node.type === 'code' && /^(`{3,}|~{3,})/.exec(raw)?.[1]
  if (fence) {
    const closer = /(?:\r\n?|\n) {0,3}(`+|~+)[ \t]*$/.exec(raw)?.[1]
    if (!closer?.startsWith(fence)) return finished ? 'fallback' : 'open'
    return finished || /^\r?\n|^\r[^\n]/.test(tail) ? 'ready' : 'open'
  }
  if (finished || !last) return 'ready'
  // Lists and indented code can continue even after a blank line.
  const blankLine = /^(?:\r\n|\n)[ \t]*(?:\r\n|\n)/.test(tail)
  return blankLine && node.type !== 'list' && node.type !== 'code' ? 'ready' : 'open'
}

// Match the undisturbed edges of a replacement, never the text of an
// arbitrary block. Overlapping prefix/suffix matches imply ambiguous copies.
function previousBlocks(doc, source, replacement) {
  const old = doc.source
  const match = new Map()
  if (!replacement || source === old) {
    for (const block of doc.blocks) match.set(block.span.start, block)
    return match
  }
  let prefix = 0
  let suffix = 0
  const limit = Math.min(old.length, source.length)
  while (prefix < limit && old[prefix] === source[prefix]) prefix++
  while (suffix < limit && old.at(-1 - suffix) === source.at(-1 - suffix)) suffix++
  const delta = source.length - old.length
  for (const block of doc.blocks) {
    const { start, end } = block.span
    if (end <= prefix && end <= limit - suffix) match.set(start, block)
    else if (start >= old.length - suffix && start >= prefix && start + delta >= prefix) {
      match.set(start + delta, block)
    }
  }
  return match
}

function visitTree(node, visit) {
  visit(node)
  node.children?.forEach(child => visitTree(child, visit))
}

function dependencies(node, definitions) {
  const ids = new Set()
  visitTree(node, child => {
    if (child.type === 'linkReference' || child.type === 'imageReference') ids.add(child.identifier)
  })
  const dependsOn = [...ids]
  return { dependsOn, targets: dependsOn.map(id => definitions.get(id)) }
}

export function parseBlocks(doc, source, phase, replacement, gfm) {
  const tree = fromMarkdown(source, gfm?.options)
  gfm?.joinProtocols(tree, source)
  const { children } = tree
  const previous = previousBlocks(doc, source, replacement)
  const definitions = new Map()
  visitTree(tree, node => {
    if (node.type === 'definition' && !definitions.has(node.identifier)) {
      definitions.set(node.identifier, { url: node.url, title: node.title })
    }
  })

  let nextKey = doc.nextKey
  const blocks = children.map((data, index) => {
    const start = data.position.start.offset
    const end = data.position.end.offset
    const raw = source.slice(start, end)
    const state = blockState(data, raw, source.slice(end), index === children.length - 1, phase)
    const refs = dependencies(data, definitions)
    let prev = previous.get(start)
    if (replacement && prev && prev.raw !== raw) prev = undefined

    if (prev && prev.state === state && prev.raw === raw &&
        JSON.stringify(prev.data) === JSON.stringify(data) &&
        JSON.stringify(prev.targets) === JSON.stringify(refs.targets)) return prev

    return freezeTree({
      key: prev?.key ?? JSON.stringify([doc.messageId, doc.generation, nextKey++]),
      version: (prev?.version ?? 0) + 1,
      kind: data.type, state, span: { start, end }, raw, data, ...refs,
    })
  })
  return { blocks: Object.freeze(blocks), nextKey }
}
