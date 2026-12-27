import { parseBlocks } from './blocks.js'

export function runtime(gfm) {
  const defaultDialect = gfm ? 'gfm' : 'commonmark'

  function createDocument({ messageId, generation, dialect = defaultDialect }) {
    if (dialect !== defaultDialect && dialect !== 'commonmark') throw new TypeError('Unknown Markdown dialect')
    if (typeof messageId !== 'string' || !messageId || !Number.isSafeInteger(generation) || generation < 0) {
      throw new TypeError('Expected a message ID and a non-negative integer generation')
    }
    return Object.freeze({
      messageId, generation, dialect, source: '', phase: 'streaming', seq: 0,
      blocks: Object.freeze([]), nextKey: 1, lastInput: null, diagnostic: null,
    })
  }

  function applyInput(doc, input) {
    if (!gfm && doc.dialect !== 'commonmark') throw new TypeError('Expected a CommonMark document')
    const { messageId, generation, kind, seq, text } = input
    if (doc.phase !== 'streaming' || messageId !== doc.messageId || generation !== doc.generation) return doc
    if (!Number.isSafeInteger(seq) || seq < 1) throw new RangeError('Expected a positive sequence number')
    const hasText = kind === 'append' || kind === 'snapshot'
    if (hasText ? typeof text !== 'string' : kind !== 'finish' && kind !== 'cancel') {
      throw new TypeError('Invalid document operation')
    }

    // One-event retry window. Older events and late work cannot rewind this generation.
    if (seq < doc.seq) return doc
    if (seq === doc.seq && !(kind === 'snapshot' && doc.diagnostic)) {
      if (doc.lastInput.kind === kind && (!hasText || doc.lastInput.text === text)) return doc
      return Object.freeze({ ...doc, diagnostic: 'conflict' })
    }
    if (kind !== 'snapshot' && kind !== 'cancel') {
      if (doc.diagnostic) return doc
      if (seq !== doc.seq + 1) return Object.freeze({ ...doc, diagnostic: 'gap' })
    }

    let source = doc.source
    if (kind === 'append') source += text
    if (kind === 'snapshot') source = text
    const phase = kind === 'cancel' ? 'cancelled' : kind === 'finish' ? 'finished' : 'streaming'
    const parsed = parseBlocks(doc, source, phase, kind === 'snapshot', doc.dialect === 'gfm' ? gfm : undefined)
    return Object.freeze({
      ...doc, ...parsed, source, phase, seq, diagnostic: null,
      lastInput: Object.freeze(hasText ? { kind, text } : { kind }),
    })
  }

  // Static documents and streams share the same parser and block contract.
  function parseDocument(source, { messageId = 'document', generation = 0, dialect } = {}) {
    const doc = createDocument({ messageId, generation, dialect })
    if (typeof source !== 'string') throw new TypeError('Expected Markdown text')
    return Object.freeze({
      ...doc, ...parseBlocks(doc, source, 'finished', true, doc.dialect === 'gfm' ? gfm : undefined), phase: 'finished', source,
      seq: 1, lastInput: Object.freeze({ kind: 'snapshot', text: source }),
    })
  }

  return { createDocument, applyInput, parseDocument }
}
