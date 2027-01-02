import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { applyInput, createDocument, parseDocument } from '@markflowjs/core'
import { Markflow } from '@markflowjs/react'
import { iconAliases } from '@markflowjs/react/extensions'
import * as icons from '@markflowjs/react/icons'

const { createIconRenderer, ...catalog } = icons
const renderIcon = createIconRenderer([icons.Camera])
const html = (document, props) => renderToStaticMarkup(h(Markflow, {document, renderIcon, ...props}))

test('every optional glyph has distinct geometry and a valid prose name', () => {
  const drawings = new Set()
  for (const glyph of Object.values(catalog)) {
    const {name,render} = glyph
    const svg = renderToStaticMarkup(render())
    assert.match(svg, /^<svg .*stroke="currentColor"/)
    assert.doesNotMatch(svg, /href|<script|<image|style=|<foreignObject/i)
    assert.ok(html(parseDocument(':icon['+name+', Test]:'), {renderIcon:createIconRenderer([glyph])}).includes(svg),name)
    drawings.add(svg)
  }
  assert.equal(drawings.size,1456)
  assert.equal(drawings.size,Object.keys(catalog).length)
})

test('host allowlist with SSR, split token, aliases, built-ins and diagram fallback', () => {
  const id = {messageId:'icons',generation:1}
  const first = applyInput(createDocument(id), {...id,kind:'append',seq:1,text:'مرحبا :icon[cam'})
  assert.doesNotMatch(html(first),/<svg/)
  const doc = applyInput(first,{...id,kind:'append',seq:2,text:'era, صورة]: :icon[rocket, No]: :icon[constructor, Safe]:'})
  assert.match(html(doc),/aria-label="صورة"/)
  assert.match(html(doc),/<bdi>No<\/bdi>.*<bdi>Safe<\/bdi>/)
  assert.doesNotMatch(html(doc,{renderIcon:undefined}),/<svg/)
  assert.match(html(parseDocument(':icon[كاميرا]:'),{renderIcon:iconAliases({camera:['كاميرا']},renderIcon)}),/<svg/)
  const old = parseDocument('globe shield cpu server database'.split(' ').map(n=>':icon['+n+']:').join(' '))
  assert.equal(html(old),html(old,{renderIcon:undefined}))
  const graph = parseDocument('~~~diagram\n{"title":"Trip","direction":"horizontal","nodes":[{"id":"a","label":"صور","icon":"camera"},{"id":"b","label":"Next","icon":"rocket"}],"edges":[{"from":"a","to":"b"}]}\n~~~')
  assert.equal(html(graph).match(/<svg/g)?.length,1)
  assert.match(html(graph),/aria-hidden="true".*صور.*Next/)
})
