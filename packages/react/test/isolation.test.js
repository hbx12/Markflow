import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { applyInput, createDocument, parseDocument } from '@markflowjs/core'
import { Markflow } from '@markflowjs/react'

const revision = { messageId: 'm17', generation: 2 }
const render = document => renderToStaticMarkup(createElement(Markflow, { document }))

test('a described choice is text, never a document operation', () => {
  const doc = createDocument(revision)
  const choice = {
    ...revision, type: 'choice.submit', eventId: 'ev-82',
    surfaceId: 'next', surfaceRevision: 3, optionId: 'diagram',
  }
  assert.throws(() => applyInput(doc, { ...choice, kind: choice.type, seq: 1 }),
    /Invalid document operation/)
  const source = '~~~action\n' + JSON.stringify(choice) + '\n~~~'
  const next = applyInput(doc, { ...revision, kind: 'append', text: source, seq: 1 })
  assert.equal(next.blocks[0].data.value, JSON.stringify(choice))
  assert.match(render(next), /<code data-language="action">.*choice\.submit/)
  assert.doesNotMatch(render(next), /<(button|form|input|a)\b/)
})

test('late reference targets keep blocked labels and preserve allowed links', () => {
  const start = '[مرفوض][bad] [docs][ok]\n\n'
  for (const target of ['javascript:void', 'data:text/plain,hello', 'file:///notes',
    '//example.invalid', 'action:choice.submit']) {
    let doc = createDocument(revision)
    const end = '[bad]: ' + target + '\n[ok]: /docs\n'
    for (const [index, text] of [start, end].entries()) {
      doc = applyInput(doc, { ...revision, seq: index + 1, kind: 'append', text })
      assert.match(render(doc), /مرفوض/)
    }
    const html = render(doc)
    assert.deepEqual(html.match(/href="[^"]*"/g), ['href="/docs"'])
    doc = applyInput(doc, { ...revision, kind: 'finish', seq: 3 })
    assert.equal(render(doc), render(parseDocument(start + end)))
  }
})
