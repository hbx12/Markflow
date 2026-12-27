import { createElement as h, Fragment } from 'react'
import { parseDocument } from '@markflowjs/core'
import { Markflow } from './index.js'

const states = new Set(['pending', 'running', 'complete', 'error', 'cancelled'])
const valid = value => typeof value === 'string' && !!value.trim()

function publicUrl(value) {
  if (!valid(value) || !/^https?:\/\//i.test(value) || /[\s\\]/.test(value)) return
  try {
    const url = new URL(value)
    if (!url.username && !url.password && url.hostname) return url.href
  } catch {
    return
  }
}

function sourceView(source) {
  if (!valid(source?.title)) return
  return { title: source.title, url: publicUrl(source.url) }
}

function toolView(tool) {
  if (!valid(tool?.name) || !states.has(tool.state)) return
  return { name: tool.name, state: tool.state,
    summary: valid(tool.summary) ? tool.summary : undefined }
}

// Only the host supplies the envelope and lookups. Never spread a part or
// registry entry into a snapshot: either can contain non-public fields.
export function snapshotMessage(message, channels) {
  const { messageId, generation, parts } = message
  if (!valid(messageId) || !Number.isSafeInteger(generation) || generation < 0 ||
      !Array.isArray(parts)) throw new TypeError('Invalid message')
  const current = channels?.messageId === messageId && channels.generation === generation
  const seen = new Set()
  return { messageId, generation, parts: parts.map(part => {
    if (!valid(part?.id) || seen.has(part.id)) throw new TypeError('Invalid part ID')
    const { id, kind } = part
    seen.add(id)
    if (kind === 'text' && typeof part.markdown === 'string') return { id, kind, markdown: part.markdown }
    if (kind === 'source') {
      const source = current && valid(part.sourceId) && channels.sources?.get(part.sourceId)
      return { id, kind, source: sourceView(source) }
    }
    if (kind === 'tool') {
      const tool = current && valid(part.callId) && channels.tools?.get(part.callId)
      return { id, kind, tool: toolView(tool) }
    }
    if (kind === 'surface') {
      const summary = current && valid(part.surfaceId) && channels.surfaces?.get(part.surfaceId)
      return { id, kind, summary: valid(summary) ? summary : undefined }
    }
    return { id, kind: 'unavailable' }
  }) }
}

function display(part, snapshot, live) {
  const fallback = text => h('p', { dir: 'auto' }, text)
  switch (part.kind) {
    case 'text': {
      const document = parseDocument(part.markdown, snapshot)
      return h(Markflow, { document, headless: live?.headless,
        renderDiagram: live ? undefined : null })
    }
    case 'source': {
      const source = sourceView(part.source)
      if (!source) return fallback('Source unavailable')
      const title = h('bdi', null, source.title)
      const citation = h('p', null, 'Source · ', h('cite', null,
        source.url ? h('a', { href: source.url }, title) : title))
      return live?.renderSource?.(source, citation) ?? citation
    }
    case 'tool': {
      const tool = toolView(part.tool)
      if (!tool) return fallback('Tool result unavailable')
      const result = h('section', { 'aria-label': 'Tool result' },
        h('p', null, h('bdi', null, tool.name), live ? ' · ' : ' · Recorded state · ', tool.state),
        tool.summary && fallback(tool.summary))
      return live?.renderTool?.(tool, result) ?? result
    }
    case 'surface':
      return fallback(valid(part.summary) ? part.summary : 'Interaction unavailable')
    default:
      return fallback('Content unavailable')
  }
}

function partsView(snapshot, live) {
  return snapshot.parts.map(part =>
    h(Fragment, { key: JSON.stringify([snapshot.messageId, snapshot.generation, part.id]) },
      display(part, snapshot, live)))
}

export function MessageView(props) {
  return partsView(snapshotMessage(props.message, props.channels), props)
}

// Intentionally accepts no live registries, render callbacks or event handlers.
export function ArchivedMessage({ snapshot }) {
  return partsView(snapshot)
}
