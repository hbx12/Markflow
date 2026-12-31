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
  assert.doesNotMatch(render(text), /data-alert|aria-selected/)
  assert.match(render(text,{alerts:true,tabs:true}),/data-alert="NOTE".*aria-selected="true".*&lt;b&gt;/s)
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

test('multiple footnote references, scoped return links and trusted slots',()=>{
  const document = parseDocument('Here[^x] وهنا[^x]\n\n[^x]: **Note**\n\n> [!TIP]\n> Try')
  const renderBlock = technical({footnotes:{document,prefix:'reply'},alerts:true,
    slots:{alert:(_,view)=>h('section',null,view())}})
  const output = html(h(Markflow,{document,renderBlock}))
  assert.equal(output.match(/role="doc-noteref"/g)?.length,2)
  assert.equal(output.match(/role="doc-backlink"/g)?.length,2)
  assert.match(output,/<strong>Note<\/strong>/)
  assert.match(output,/<section><aside/)
  assert.throws(()=>technical({footnotes:{document,prefix:'bad id'}}))
})

import {createExtensions} from '@markflowjs/react/extensions'
test('capability metadata is immutable and contains no factories or origin details',()=>{
  const root = createExtensions()
  const child = root.add({id:'app:plane',kind:'icon',source:'host',version:1,render:()=>null})
  assert.deepEqual(root.capabilities,[])
  assert.deepEqual(child.capabilities,[{id:'app:plane',kind:'icon',version:1}])
  assert.throws(()=>{ child.capabilities[0].version = 2 })
})

import {academic} from '@markflowjs/react/technical'
test('academic markers require opt-in prose and a host citation map',()=>{
  const document=parseDocument('==Note== x^2^ [@demo] [@unknown] `==code==` [x^2^](/docs)')
  assert.doesNotMatch(html(h(Markflow,{document})),/<cite>|<mark>|<sup>/)
  const output=html(h(Markflow,{document,renderText:academic({citations:new Map([['demo','<Research>']])})}))
  assert.match(output,/<mark>Note<\/mark> x<sup>2<\/sup> <cite>&lt;Research&gt;<\/cite> \[@unknown\]/)
  assert.match(output,/==code==/)
  assert.match(output,/>x\^2\^<\/a>/)
})
