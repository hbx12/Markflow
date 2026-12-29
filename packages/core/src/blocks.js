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
function previousBlocks(doc, source, replacement, skip) {
  const old = doc.source
  const match = new Map()
  if (!replacement || source === old) {
    for (let i = skip; i < doc.blocks.length; i++) {
      const block = doc.blocks[i]
      match.set(block.span.start, block)
    }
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

// Only resume after an already parsed top-level paragraph or heading and a
// complete blank line. Containers, lists and indented code can continue across
// blank lines. A later definition can change earlier bracketed Markdown, and
// definitions in the prefix can affect new references. Keep both cases whole.
function checkpoint(doc) {
  for (let i = doc.blocks.length - 1; i >= 0; i--) {
    const block = doc.blocks[i]
    if (block.kind !== 'paragraph' && block.kind !== 'heading') continue
    const end = block.span.end
    const gap = /^(?:\r?\n){2}/.exec(doc.source.slice(end, end + 4))
    if (!gap) continue
    const offset = end + gap[0].length
    if (doc.source.slice(0, offset).includes('[')) break
    return { count: i + 1, offset, lines: block.data.position.end.line + 1 }
  }
}

function rebase(node, offset, lines) {
  // GFM auto-links can share an entire position with their child text.
  const shift = p => ({ ...p, offset: p.offset + offset, line: p.line + lines })
  const { start, end } = node.position
  node.position = { start: shift(start), end: shift(end) }
}

export function parseBlocks(doc, source, phase, replacement, gfm) {
  const cut = !replacement && phase === 'streaming' && checkpoint(doc)
  // A leading BOM is special at document start, not in the middle.
  const resume = cut && source[cut.offset] !== '\uFEFF' ? cut : null
  const tail = resume ? source.slice(resume.offset) : source
  const tree = fromMarkdown(tail, gfm?.options)
  gfm?.joinProtocols(tree, tail)
  const { children } = tree
  const previous = previousBlocks(doc, source, replacement, resume?.count ?? 0)
  const definitions = new Map()
  visitTree(tree, node => {
    if (resume && node.position) rebase(node, resume.offset, resume.lines)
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
  return { blocks: Object.freeze(resume ? doc.blocks.slice(0, resume.count).concat(blocks) : blocks), nextKey }
}
