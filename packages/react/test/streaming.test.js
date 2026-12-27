import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { applyInput, createDocument, parseDocument } from '@markflowjs/core'
import { Markflow } from '@markflowjs/react'

const examples = {
  links: 'Read [the **guide**](https://example.org/a_(b) "help") and [ref].\n\n[ref]: /ok',
  tables: '| Name | Name |\r\n| :-- | --: |\r\n| `a\\|b` | 20 |\r\n',
  code: 'Inline `x`\n\n````js\nconst x = "東京"\n```\n````\n',
  mixed: 'English **مرحبا** 🌍 [日本語](/docs) café e\u0301\n\nשלום [link](/a)',
  unclosed: 'مرحبا\n\n~~~ts\nconst answer = 42',
}

const revision = { messageId: 'response', generation: 1 }
const render = (document, headless) => renderToStaticMarkup(createElement(Markflow, { document, headless }))

function checkReplay(parts, full) {
  let doc = createDocument(revision)
  for (const text of parts) {
    doc = applyInput(doc, { ...revision, seq: doc.seq + 1, kind: 'append', text })
  }
  doc = applyInput(doc, { ...revision, seq: doc.seq + 1, kind: 'finish' })
  assert.equal(doc.source, full.source)
  // Keys and version counters reflect the stream history, not the final syntax.
  const structure = d => d.blocks.map(({ key, version, ...block }) => block)
  assert.deepEqual(structure(doc), structure(full))
  for (const headless of [true, false]) assert.equal(render(doc, headless), render(full, headless))
}

for (const [name, source] of Object.entries(examples)) {
  test(`${name}: all two-part UTF-16 splits match a complete parse`, () => {
    const full = parseDocument(source, revision)
    for (let i = 0; i <= source.length; i++) checkReplay([source.slice(0, i), source.slice(i)], full)
  })

  test(`${name}: one byte at a time through a streaming UTF-8 decoder`, () => {
    const decoder = new TextDecoder('utf-8', { fatal: true })
    const chunks = []
    for (const byte of new TextEncoder().encode(source)) {
      const text = decoder.decode(Uint8Array.of(byte), { stream: true })
      if (text) chunks.push(text)
    }
    chunks.push(decoder.decode())
    checkReplay(chunks, parseDocument(source, revision))
  })
}
