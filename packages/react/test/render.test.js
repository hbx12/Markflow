import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement as h } from 'react'
import { renderToStaticMarkup as html } from 'react-dom/server'
import { Markflow } from '@markflowjs/react'
import { createDocument, applyInput, parseDocument } from '@markflowjs/core'

const source = [
  '## مثال', '', 'كود `js` و**نص** و~~حذف~~ و[مرجع][a].', '',
  '- [x] completed', '- [ ] pending', '',
  '| key | value |', '| :--- | ---: |', '| a | 12 |', '', '[a]: https://example.com',
].join('\n')

test('the same frozen document produces identical inner markup without theme or wrapper', () => {
  const document = parseDocument(source)
  const before = JSON.stringify(document)
  const plain = html(h(Markflow, { document, headless: true }))
  assert.equal(html(h(Markflow, { document })), `<div class="markflow">${plain}</div>`)
  assert.doesNotMatch(plain, /class=|style=/)
  assert.match(plain, /<table>/)
  assert.match(plain, /<th align="right"/)
  assert.match(plain, /<del>حذف<\/del>/)
  assert.match(plain, /href="https:\/\/example.com"/)
  assert.equal(plain.match(/disabled=""/g).length, 2)
  assert.equal(JSON.stringify(document), before)
})

test('a custom renderer receives the original block and can delegate the rest', () => {
  const document = parseDocument('# title\n\n1. **example**')
  const received = []
  const renderBlock = (block, fallback) => {
    received.push(block)
    return block.kind === 'heading' ? h('header', null, block.raw) : fallback()
  }
  const rendered = html(h(Markflow, { document, headless: true, renderBlock }))
  assert.equal(received[0], document.blocks[0])
  assert.match(rendered, /^<header># title<\/header><ol><li dir="auto"><strong>example/)
})

test('HTML stays text, unsafe links have no href and images do not request remote resources', () => {
  const document = parseDocument('<script>alert(1)</script>\n\n[bad](javascript:alert) ![label](https://example.org/a.png)')
  const rendered = html(h(Markflow, { document }))
  assert.doesNotMatch(rendered, /<script|href=|<img/)
  assert.match(rendered, /&lt;script&gt;/)
  assert.match(rendered, /bad label/)
})

test('cancelled content and unterminated fences remain readable as literal source', () => {
  const id = { messageId: 'a', generation: 1 }
  const first = applyInput(createDocument(id), { ...id, kind: 'append', seq: 1, text: '**x**' })
  const document = applyInput(first, { ...id, kind: 'cancel', seq: 2 })
  assert.match(html(h(Markflow, { document })), /<pre dir="auto">\*\*x\*\*<\/pre>/)
  assert.match(html(h(Markflow, { document: parseDocument('~~~js\nx') })), /~~~js/)
})

test('a streamed document and a static parse render alike in both modes', () => {
  const id = { messageId: 'b', generation: 2 }
  let doc = createDocument(id)
  for (const text of [source.slice(0, 13), source.slice(13)]) {
    doc = applyInput(doc, { ...id, kind: 'append', seq: doc.seq + 1, text })
  }
  doc = applyInput(doc, { ...id, kind: 'finish', seq: 3 })
  for (const headless of [true, false]) {
    assert.equal(html(h(Markflow, { document: doc, headless })),
      html(h(Markflow, { document: parseDocument(source), headless })))
  }
})
