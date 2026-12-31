import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement as h } from 'react'
import { renderToStaticMarkup as html } from 'react-dom/server'
import { Markflow } from '@markflowjs/react'
import { parseDocument } from '@markflowjs/core'
import { technical } from '@markflowjs/react/technical'
import { MathView } from '@markflowjs/react/math'
import { MermaidView } from '@markflowjs/react/mermaid'

test('technical blocks opt in and preserve rejected input',()=>{
  const render = (s, options) => html(h(Markflow,{document:parseDocument(s),renderBlock:technical(options)}))
  const text = '> [!NOTE]\n> مرحبا\n\n~~~tabs\n:: A\n<b>\n:: B\n2\n~~~'
  assert.doesNotMatch(render(text), /data-alert|aria-pressed/)
  assert.match(render(text,{alerts:true,tabs:true}),/data-alert="NOTE".*aria-pressed="true".*&lt;b&gt;/s)
  assert.match(render('![alt](https://example.org/a)',{image:()=>true}),/<img/)
  assert.doesNotMatch(render('![alt](https://example.org/a)',{image:()=>false}),/<img/)
  for (const component of [MermaidView,MathView])
    assert.equal(html(h(component,{source:'<literal>'})), '&lt;literal&gt;')
})

import { iconAliases } from '@markflowjs/react/extensions'
test('host icon aliases preserve the accessible label and reject collisions',()=>{
  const renderIcon = iconAliases({shield:['درع','protection']})
  const document = parseDocument(':icon[درع, أمان]:')
  assert.match(html(h(Markflow,{document,renderIcon})),/aria-label="أمان".*<svg/)
  assert.throws(()=>iconAliases({shield:['cpu'],cpu:[]}),TypeError)
})
