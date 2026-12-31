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

import {bibliography} from '@markflowjs/react/technical'
test('host reference targets preserve prices, escapes, link text and code',()=>{
  const citations=new Map([['ref','A & B']])
  const wiki=new Map([['أنواع','part2'],['unsafe','javascript:test']])
  const document=parseDocument('$4.20 [[أنواع]] [@ref] [[unsafe]] `[@ref]` [==link==](/x)\n\n\\==escaped==')
  const text=html(h(Markflow,{document,renderText:academic({citations,wiki,prefix:'r'})}))
  assert.match(text,/\$4.20 .*href="#part2".*href="#r-cite-ref".*A &amp; B.*\[\[unsafe\]\].*\[@ref\]/)
  assert.doesNotMatch(text,/javascript|<mark>/)
  assert.match(html(bibliography(citations,'r')),/id="r-cite-ref".*A &amp; B/)
  assert.throws(()=>bibliography(citations,'bad prefix'))
})
test('rich tabs, grid, details and host media require complete explicit fences',()=>{
  const options={tabs:'markdown',grid:true,details:true,media:new Map([
    ['intro',{kind:'video',src:'https://example.org/a',label:'Intro'}],
    ['bad',{kind:'audio',src:'javascript:x',label:'X'}]])}
  const render=s=>html(h(Markflow,{document:parseDocument(s),renderBlock:technical(options)}))
  const tabs='~~~tabs\n:: One\n**bold** [x](javascript:test) <img>\n:: Two\nmore'
  assert.doesNotMatch(render(tabs),/role="tab"/)
  const out=render(tabs+'\n~~~')
  assert.match(out,/<strong>bold/)
  assert.doesNotMatch(out,/<img|href=/)
  assert.match(render('~~~details\nRead\n- detail\n~~~'),/<details>.*<li/)
  const grid='~~~grid\n+---+---+\n| A | B |\n+===+===+\n| 1 | س |\n| 2 | 3 |\n+---+---+\n~~~'
  assert.match(render(grid),/<thead>.*1\n2.*س\n3/s)
  assert.doesNotMatch(render(grid.replace(' 1 ','1')),/<table/)
  assert.match(render('~~~video\nintro\n~~~'),/<video.*preload="none"/)
  assert.doesNotMatch(render('~~~audio\nbad\n~~~\n\n~~~video\nhttps://example.org\n~~~'),/<video|<audio/)
})
test('scoped registry denies history, conflicts and stale event callbacks',()=>{
  let handler
  const requests=[]
  const app=createExtensions().add({id:'app.send',source:'app',version:1,kind:'component',
    parse:data=>({title:data.title}),render:(data,ctx)=>{
      handler=()=>ctx.request(data.title)
      return h('button',{dir:ctx.dir,onClick:handler},ctx.locale)
    }}).add({id:'app:moon',source:'app',version:1,kind:'icon',render:()=>h('i',null,'moon')})
  const opts={allow:['app.send','app:moon'],aliases:{'app:moon':['قمر']},dir:'rtl',locale:'ar',
    onAction:(...args)=>requests.push(args)}
  const document=parseDocument('~~~component\n{"component":"app.send","version":1,"props":{"title":"ok"}}\n~~~')
  const render=scope=>html(h(Markflow,{document,...scope.props}))
  const scope=app.scope(opts)
  assert.match(render(scope),/<button dir="rtl">ar/)
  assert.equal(requests.length,0)
  assert.match(html(scope.props.renderIcon({name:'قمر',label:'moon'})),/<i>moon/)
  handler()
  scope.revoke()
  handler()
  assert.deepEqual(requests,[['app.send','ok']])
  assert.doesNotMatch(render(scope),/<button/)
  assert.doesNotMatch(render(app.scope({...opts,history:true})),/<button/)
  assert.throws(()=>app.scope({...opts,aliases:{'app:moon':['app:moon']}}))
})

import {createDocument,applyInput} from '@markflowjs/core'
test('fragmented nested panels never activate a host media slot',()=>{
  const id={messageId:'m',generation:1}
  let doc=createDocument(id)
  const source='~~~~tabs\r\n:: A\r\n~~~video\r\nintro\r\n~~~\r\n:: B\r\n$50\r\n~~~~\r\n'
  const renderBlock=technical({tabs:'markdown',media:new Map([['intro',
    {kind:'video',src:'https://example.org/clip',label:'Clip'}]])})
  const render=()=>html(h(Markflow,{document:doc,renderBlock}))
  for (const text of source) {
    doc=applyInput(doc,{...id,kind:'append',seq:doc.seq+1,text})
    assert.doesNotMatch(render(),/<video/)
  }
  doc=applyInput(doc,{...id,kind:'finish',seq:doc.seq+1})
  assert.equal(doc.source,source)
  assert.match(render(),/role="tabpanel".*data-language="video".*intro/s)
})

import { Markflow as Basic } from '@markflowjs/react/basic'
test('cancel reading preserves inert Markdown and raw source, including repeated opens',()=>{
  const id={messageId:'reading',generation:1}
  const text='**مرحبا**\r\n\r\n- one\r\n- two\r\n\r\n![alt](https://example.org/media)\r\n\r\n~~~video\r\nclip\r\n~~~\r\n\r\n~~~js\r\nconst x ='
  const stream=applyInput(createDocument(id),{...id,kind:'append',seq:1,text})
  const document=applyInput(stream,{...id,kind:'cancel',seq:2})
  assert.equal(document.source,text)
  assert.equal(applyInput(document,{...id,kind:'append',seq:3,text:'late'}),document)
  const retry=createDocument({...id,generation:2})
  assert.equal(applyInput(retry,{...id,kind:'append',seq:3,text:'late'}),retry)
  let calls=0
  const unexpected=()=>{calls++;return null}
  for (const View of [Markflow,Basic]) {
    assert.match(html(h(View,{document})),/\*\*مرحبا\*\*/)
    const open=()=>html(h(View,{document,cancelView:'markdown',renderBlock:unexpected,
      renderText:unexpected,renderDiagram:unexpected,renderIcon:unexpected,codeHeader:unexpected}))
    const result=open()
    assert.equal(result,open())
    html(h(View,{document,cancelView:'markdown',copy:{renderIcon:unexpected,writeText:unexpected}}))
    assert.match(result,/<strong>مرحبا.*<li.*alt.*<code.*clip.*const x =/s)
    assert.doesNotMatch(result,/<img|<video|<button|<audio|<script/)
  }
  assert.equal(calls,0)
})

import {sectionIndex} from '@markflowjs/react/technical'
test('ordered host documents, plain definitions and inert diff',()=>{
  const docs=[parseDocument('# A\n\n## B'),parseDocument('# C\n\n~~~definitions\nAPI :: interface\n~~~\n\n~~~diff\n-old\n+<script>\n~~~')]
  const sections=sectionIndex(docs,'ch')
  assert.deepEqual([...sections.values()].map(x=>x.number),['1','1.1','2'])
  const renderBlock=technical({sections,diff:true,definitions:true})
  const output=html(h(Markflow,{document:docs[1],renderBlock}))
  assert.match(output,/id="ch-section-3".*<dl>.*API.*<del>-old.*<ins>\+&lt;script&gt;/s)
  assert.throws(()=>sectionIndex([docs[0],docs[0]],'ch'))
})
