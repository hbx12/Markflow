// Bind only text that can be traced to a literal slice of the original source.
// The parser and DOM text offsets both use UTF-16. Never search the whole reply.
function segments(block, root) {
  const leaves = []
  function visit(node) {
    if (node.children) node.children.forEach(visit)
    else if (node.value || node.alt) leaves.push(node)
  }
  visit(block.data)
  const walker = root.ownerDocument.createTreeWalker(root, 4) // SHOW_TEXT
  const result = []
  for (const leaf of leaves) {
    let text = walker.nextNode()
    const value = leaf.value ?? leaf.alt
    const code = leaf.type === 'code' && leaf === block.data
    if (!text || (!code && text.data !== value)) return []
    if (!leaf.position) continue
    const relative = leaf.position.start.offset - block.span.start
    const raw = block.raw.slice(relative, leaf.position.end.offset - block.span.start)
    const offset = raw.indexOf(value, leaf.type === 'code' && leaf.lang ? raw.indexOf('\n') + 1 : 0)
    if (offset < 0) continue
    const start = block.span.start + relative + offset
    // A highlighted top-level code leaf spans many token and newline nodes.
    if (code) {
      if (root.textContent !== value) return []
      let at = start
      while (text) {
        result.push({ text, start: at, end: at + text.length })
        at += text.length
        text = walker.nextNode()
      }
    } else {
      result.push({ text, start, end: start + value.length })
    }
  }
  return result
}

function endpoint(doc, roots, node, offset) {
  for (const block of doc.blocks) {
    const root = roots.get(block.key)
    if (!root?.contains(node)) continue
    const run = segments(block, root).find(part => part.text === node)
    if (run) return { key: block.key, offset: run.start + offset }
  }
}

export function captureSelection(previous, next, roots, reading = false) {
  if (previous === next || previous.phase !== 'streaming' || (!reading && next.phase === 'cancelled') ||
      previous.messageId !== next.messageId || previous.generation !== next.generation ||
      !next.source.startsWith(previous.source)) return null
  const selection = roots.values().next().value?.ownerDocument.getSelection()
  if (!selection || selection.isCollapsed || selection.rangeCount !== 1) return null
  const range = selection.getRangeAt(0)
  const start = endpoint(previous, roots, range.startContainer, range.startOffset)
  const end = endpoint(previous, roots, range.endContainer, range.endOffset)
  if (!start || !end) return null
  const backward = selection.anchorNode === range.endContainer && selection.anchorOffset === range.endOffset
  return { selection, backward, start, end, text: range.toString() }
}

function resolve(doc, roots, point, isStart) {
  const root = roots.get(point.key)
  if (!root) return
  const block = doc.blocks.find(item => item.key === point.key)
  const run = segments(block, root).find(({ start, end }) => isStart
    ? start <= point.offset && point.offset < end
    : start < point.offset && point.offset <= end)
  if (run) return [run.text, point.offset - run.start]
}

export function restoreSelection(snapshot, doc, roots) {
  if (!snapshot) return
  const { selection, backward, text } = snapshot
  const start = resolve(doc, roots, snapshot.start, true)
  const end = resolve(doc, roots, snapshot.end, false)
  if (!start || !end) return
  const range = start[0].ownerDocument.createRange()
  range.setStart(...start)
  range.setEnd(...end)
  if (range.toString() !== text) return

  const [anchor, focus] = backward ? [end, start] : [start, end]
  if (selection.anchorNode === anchor[0] && selection.anchorOffset === anchor[1] &&
      selection.focusNode === focus[0] && selection.focusOffset === focus[1]) return
  selection.setBaseAndExtent(...anchor, ...focus)
}
