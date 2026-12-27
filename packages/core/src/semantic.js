const namePattern = /^[\p{L}\p{N}_:.-]{1,64}$/u
const label = value => typeof value === 'string' && value.trim() !== '' &&
  value.length <= 256 && !/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(value)
const record = (value, keys) => value && typeof value === 'object' &&
  !Array.isArray(value) && Object.keys(value).every(key => keys.includes(key))

// Bound nesting before parsing. Compare decoded keys so Unicode escapes
// cannot hide duplicate fields from the validator.
function boundedJSON(source) {
  if (source.length > 32768 || new TextEncoder().encode(source).length > 32768) return
  const stack = []
  for (const [token] of source.matchAll(/"(?:[^"\\]|\\.)*"(?:\s*:)?|[{}[\]]/g)) {
    if (token === '{' || token === '[') {
      if (stack.length >= 8) return
      stack.push(new Set())
    } else if (token.endsWith(':')) {
      const key = JSON.parse(token.slice(0, -1))
      const keys = stack.at(-1)
      if (!keys || keys.has(key)) return
      keys.add(key)
    } else if (token === '}' || token === ']') stack.pop()
  }
  return JSON.parse(source)
}

export function readDiagram(block, { steps = false } = {}) {
  if (block.kind !== 'code' || block.state !== 'ready' || block.data.lang !== 'diagram' ||
      block.data.meta || !/^(?:`{3,}|~{3,})[ \t]*diagram[ \t]*[\r\n]/.test(block.raw)) return
  let graph
  try {
    graph = boundedJSON(block.data.value)
  } catch {
    return
  }
  const fields = ['title', 'direction', 'nodes', 'edges', 'groups']
  const walkthrough = steps && graph?.version === 'D2'
  if (walkthrough) fields.push('version', 'steps')
  if (!record(graph, fields) ||
      !label(graph.title) || !['horizontal', 'vertical'].includes(graph.direction) ||
      ('groups' in graph && (!Array.isArray(graph.groups) || graph.groups.length)) ||
      !Array.isArray(graph.nodes) || !graph.nodes.length || graph.nodes.length > 24 ||
      !Array.isArray(graph.edges) || graph.edges.length > 48) return
  const ids = new Set()
  for (const node of graph.nodes) {
    if (!record(node, ['id', 'label', 'icon']) || typeof node.id !== 'string' ||
        !namePattern.test(node.id) || ids.has(node.id) || !label(node.label) ||
        ('icon' in node && (typeof node.icon !== 'string' || !namePattern.test(node.icon)))) return
    ids.add(node.id)
  }
  for (const edge of graph.edges) {
    if (!record(edge, ['from', 'to', 'bidirectional']) ||
        !ids.has(edge.from) || !ids.has(edge.to) ||
        ('bidirectional' in edge && typeof edge.bidirectional !== 'boolean')) return
  }
  if (walkthrough) {
    if (!Array.isArray(graph.steps) || !graph.steps.length || graph.steps.length > 48) return
    const seen = new Set()
    for (const step of graph.steps) {
      if (!record(step, ['id', 'focus', 'text']) || typeof step.id !== 'string' ||
          !namePattern.test(step.id) || seen.has(step.id) || !label(step.text) ||
          !Array.isArray(step.focus) || !step.focus.length || step.focus.length > ids.size ||
          new Set(step.focus).size !== step.focus.length || !step.focus.every(id => ids.has(id))) return
      seen.add(step.id)
    }
  }
  return graph
}

// Match only literal tokens. Markdown escapes and entities can change offsets.
export function iconParts(value, raw) {
  const pattern = /:icon\[([^\[\]\r\n]{1,350})\]:/g
  const matches = [...value.matchAll(pattern)]
  if (!matches.length) return [value]
  const math = [...raw.matchAll(/\$[^$]*\$/g)]
  let range = 0
  const originals = [...raw.matchAll(pattern)]
  if (matches.length !== originals.length) return [value]
  const parts = []
  let start = 0
  for (const [i, match] of matches.entries()) {
    const original = originals[i]
    while (math[range] && math[range].index + math[range][0].length <= original.index) range++
    if (math[range]?.index < original.index) continue
    if (original[0] !== match[0]) continue
    let before = original.index
    while (raw[before - 1] === '\\') before--
    if ((original.index - before) % 2) continue
    const [name, text = name, tone, ...extra] = match[1].split(',').map(field => field.trim())
    if (!namePattern.test(name) || !label(text) || extra.length ||
        (tone !== undefined && !['info', 'success', 'warning', 'danger'].includes(tone))) continue
    const end = match.index + match[0].length
    parts.push(value.slice(start, match.index), {
      name, label: text, tone, decorative: value.slice(end).trimStart().startsWith(text),
    })
    start = end
  }
  return [...parts, value.slice(start)]
}
