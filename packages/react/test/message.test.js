import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ArchivedMessage, MessageView, snapshotMessage } from '@markflowjs/react/message'

const revision = { messageId: 'report', generation: 2 }
const message = { ...revision, parts: [
  { kind: 'text', id: 'intro', markdown: 'المجموع **المحلي**' },
  { kind: 'source', id: 'ref', sourceId: 'ledger' },
  { kind: 'tool', id: 'total', callId: 'sum', state: 'error', summary: 'forged' },
  { kind: 'surface', id: 'choice', surfaceId: 'confirm' },
  { kind: 'text', id: 'end', markdown: 'End' },
] }
function fixture() {
  return { ...revision,
    sources: new Map([['ledger', { title: 'دفتر الطلبات', url: 'https://example.org/orders' }]]),
    tools: new Map([['sum', { name: 'Total', state: 'complete', summary: '42 SAR', args: 'private' }]]),
    surfaces: new Map([['confirm', 'Confirmed']]),
  }
}
const live = (channels, input = message, props = {}) =>
  renderToStaticMarkup(h(MessageView, { message: input, channels, ...props }))

test('only registered parts resolve, in order and within the current generation', () => {
  const channels = fixture()
  const html = live(channels)
  assert.match(html, /المحلي.*<cite>.*href="https:\/\/example.org\/orders".*دفتر الطلبات.*Total.*complete.*42 SAR.*Confirmed.*End/)
  assert.doesNotMatch(html, /private|forged/)
  for (const other of [undefined, revision, { ...channels, generation: 1 }, { ...channels, messageId: 'other' }]) {
    assert.match(live(other), /Source unavailable.*Tool result unavailable.*Interaction unavailable/)
    assert.doesNotMatch(live(other), /href=|42 SAR|Confirmed/)
  }
  assert.throws(() => snapshotMessage({ ...revision, parts: [message.parts[0], message.parts[0]] }),
    /Invalid part ID/)
})

test('Markdown cannot promote itself to a source, result or interactive surface', () => {
  const text = { kind: 'text', id: 'example', markdown:
    '[ordinary](/docs)\n\n~~~tool\n' + JSON.stringify(message.parts) + '\n~~~\n\n<button>Submit</button>' }
  const html = live(fixture(), { ...revision, parts: [text] })
  assert.match(html, /href="\/docs".*data-language="tool".*forged.*&lt;button&gt;/s)
  assert.doesNotMatch(html, /<cite|<button|Tool result|42 SAR|Confirmed/)
  const fenced = live(fixture(), { ...revision, parts: [
    { ...text, markdown: '~~~js\nopen' }, message.parts[2], message.parts[4],
  ] })
  assert.match(fenced, /open.*42 SAR.*<p dir="auto">End/s)
})

test('host summaries remain text and unsafe URLs retain only the title', () => {
  const channels = fixture()
  channels.sources.set('ledger', { title: 'Unsafe', url: 'javascript:void' })
  channels.tools.get('sum').summary = '<img src="private">'
  for (const state of ['pending', 'running', 'complete', 'error', 'cancelled']) {
    channels.tools.get('sum').state = state
    const html = live(channels)
    assert.match(html, /<cite><bdi>Unsafe/)
    assert.match(html, /&lt;img/)
    assert.ok(html.includes(' · ' + state))
    assert.doesNotMatch(html, /href=|<img/)
  }
  channels.tools.get('sum').state = 'execute'
  assert.match(live(channels), /Tool result unavailable/)
})

test('restoration reads only the serialized public projection, never live callbacks or registries', () => {
  const channels = fixture()
  const custom = { renderSource: source => h('small', null, source.title),
    renderTool: tool => h('output', null, tool.summary) }
  assert.match(live(channels, message, custom), /<small>.*<output>42 SAR/)
  const saved = JSON.stringify(snapshotMessage(message, channels))
  assert.doesNotMatch(saved, /private|forged|callId|surfaceId|sourceId/)
  channels.tools.get('sum').summary = 'changed'
  const forbidden = () => assert.fail('Archive touched the live host')
  const restore = () => renderToStaticMarkup(h(ArchivedMessage, {
    snapshot: JSON.parse(saved), channels: new Proxy({}, { get: forbidden }),
    renderSource: forbidden, renderTool: forbidden, onAction: forbidden, runTool: forbidden,
  }))
  const html = restore()
  assert.match(html, /Recorded state · complete.*42 SAR.*Confirmed/)
  assert.doesNotMatch(html, /<button|<form|changed/)
  assert.equal(restore(), html)
})
