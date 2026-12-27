import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { applyInput, createDocument, parseDocument } from '@markflowjs/core'
import { Markflow } from '@markflowjs/react'

const render = (document, props) => renderToStaticMarkup(createElement(Markflow, { document, ...props }))
const graph = {
  title: 'رحلة API', direction: 'horizontal',
  nodes: [{ id: 'a', label: 'خادم', icon: 'server' }, { id: 'b', label: '東京' }, { id: 'c', label: '東京' }],
  edges: [{ from: 'a', to: 'b', bidirectional: true }],
}
const fence = json => '~~~diagram\n' + json + '\n~~~'
const source = fence(JSON.stringify(graph))

test('literal prose icons respect escapes, code, links and host overrides', () => {
  const doc = parseDocument('مرحبا :icon[shield, أمان, success]: :icon[missing, 東京]: ' +
    '\\:icon[cpu]: `:icon[cpu]:` [:icon[cpu]:](/safe) :icon[server]: server')
  const html = render(doc)
  assert.match(html, /data-tone="success" role="img" aria-label="أمان"/)
  assert.match(html, /aria-hidden="true"/)
  assert.equal(html.match(/:icon\[cpu\]:/g)?.length, 3)
  assert.match(html, /<bdi>東京<\/bdi>/)
  assert.doesNotMatch(render(doc, { renderIcon: null }), /svg/)
  assert.match(render(doc, { renderIcon: icon => icon.name }), />missing</)
})

test('D0 preserves relationships, isolated nodes, text and custom views', () => {
  const doc = parseDocument(source)
  for (const props of [{}, { headless: true, renderDiagram: null }, { renderDiagram: () => null }]) {
    const html = render(doc, props)
    assert.match(html, /خادم.*↔.*東京 \(b\)/)
    assert.match(html, /東京 \(c\)/)
    assert.equal(html.includes('<svg'), !('renderDiagram' in props))
  }
  assert.match(render(doc, { renderDiagram: d => d.title + ' custom' }), /API custom/)
})

test('bad data stays escaped code and never reaches host renderers', () => {
  const json = JSON.stringify(graph)
  for (const value of ['{', json.replace('{', '{"tit\\u006ce":"x",'),
    json.replace('"b"', '"a"'), json.replace('"to":"b"', '"to":"z"'),
    json.replace('true', '1'), json.replace('東京', '界'.repeat(12000)),
    json.replace('{', '{"html":"<script>",'), '['.repeat(50000)]) {
    const html = render(parseDocument(fence(value)), { renderDiagram: () => assert.fail() })
    assert.match(html, /<code data-language="diagram">/)
    assert.doesNotMatch(html, /<script>/)
  }
})

test('stream promotes only a stable closing fence and matches a whole document', () => {
  const revision = { messageId: 'd', generation: 0 }
  let doc = createDocument(revision)
  function send(kind, text) {
    doc = applyInput(doc, { ...revision, seq: doc.seq + 1, kind, text })
    return render(doc)
  }
  assert.doesNotMatch(send('append', ':icon[cp'), /svg/)
  assert.match(send('append', 'u]:\n\n' + source.slice(0, -2)), /svg/)
  assert.doesNotMatch(send('append', '~~'), /figure/)
  assert.match(send('append', '\n'), /figure/)
  assert.equal(send('finish'), render(parseDocument(doc.source)))
})

test('prose callbacks delegate icons and skip links, code and raw HTML', () => {
  const seen = []
  const doc = parseDocument('A :icon[cpu]: [link](/url) `code`\n\n<b>raw</b>')
  const html = render(doc, { renderText(value, raw, defaultText) {
    seen.push(raw)
    return defaultText()
  } })
  assert.match(html, /<svg/)
  assert.equal(seen.join('').trim(), 'A :icon[cpu]:')
})

test('only validated D2 enables manual steps, with a complete text alternative', async () => {
  const { readDiagram } = await import('@markflowjs/core/semantic')
  const first = { id: 'start', focus: ['a'], text: 'First <button>' }
  const second = { id: 'end', focus: ['b'], text: 'Second' }
  const data = { ...graph, version: 'D2', steps: [first, second] }
  const parse = value => parseDocument(fence(JSON.stringify(value)))
  const doc = parse(data)
  assert.equal(readDiagram(doc.blocks[0]), undefined)
  const html = render(doc)
  assert.match(html, /Step 1 of 2/)
  assert.match(html, /First &lt;button&gt;/)
  assert.doesNotMatch(html, /Pause/)
  const localized = render(doc, { steps: { locale: 'ar', labels: { next: 'تقدم' },
    progress: (n,total) => n + '/' + total, renderIcon: id => '[' + id + ']' } })
  assert.match(localized, /1\/2/)
  assert.match(localized, /aria-label="تشغيل"/)
  assert.match(localized, /aria-label="تقدم" title="تقدم"[^>]*>\[next\]/)
  const staticView = render(doc, { steps: false })
  assert.doesNotMatch(staticView, /<button/)
  assert.match(staticView, /data-diagram.*First &lt;button&gt;.*Second/)
  const text = render(doc, { renderDiagram: null })
  assert.match(text, /↔.*First &lt;button&gt;.*Second/)
  assert.doesNotMatch(text, /<button/)
  for (const invalid of [{ ...graph, steps: [first] }, { ...data, autoplay: true },
    { ...data, steps: [first, first] }, { ...data, steps: [{ ...first, focus: ['missing'] }] },
    { ...data, steps: [{ ...first, action: 'submit' }] }]) {
    assert.match(render(parse(invalid), { renderDiagram: () => assert.fail() }), /<code/)
  }
})
