import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { parseDocument } from '@markflowjs/core'
import { Markflow } from '@markflowjs/react'
import { Markflow as Basic } from '@markflowjs/react/basic'

const document = parseDocument('~~~js\nconst x = 1\n~~~\n\n| اسم | value |\n| --- | --- |\n| A | 1 |')
const render = props => renderToStaticMarkup(h(Markflow, { document, ...props }))

test('copy controls are opt-in, per type, and absent from headless and basic', () => {
  assert.doesNotMatch(render({}), /button/)
  assert.equal(render({ copy: false }), render({}))
  assert.equal(render({ copy: true, headless: true }), render({ headless: true }))
  assert.doesNotMatch(renderToStaticMarkup(h(Basic, { document, copy: true })), /button/)
  assert.equal(render({ copy: true }).match(/<button/g).length, 2)
  assert.doesNotMatch(render({ copy: { table: false } }), /data-markflow-copy="table"/)
  assert.doesNotMatch(render({ copy: { code: false } }), /data-markflow-copy="code"/)
})

test('host labels and icons are safe and renderBlock can suppress a view', () => {
  const copy = {
    locale: 'ar', labels: { code: '<script>copy</script>' },
    renderIcon: (kind, copied) => h('b', null, copied ? 'done' : kind),
    writeText() { assert.fail('never write during render') },
  }
  const html = render({ copy })
  assert.match(html, /aria-label="&lt;script&gt;copy&lt;\/script&gt;"/)
  assert.match(html, /aria-label="نسخ الجدول بصيغة Markdown"/)
  assert.match(html, /<b>code<\/b>/)
  assert.doesNotMatch(html, /<script>|<svg/)
  const custom = render({ copy, renderBlock: (block, view) =>
    block.data.type === 'code' ? h('section', null, view()) : null })
  assert.match(custom, /<section><pre/)
  assert.match(custom, /data-markflow-copy="code"/)
  assert.doesNotMatch(custom, /table/)
  assert.doesNotMatch(render({ copy, renderBlock: () => 'hidden' }), /button/)
  assert.doesNotMatch(render({ document: parseDocument('~~~js\nunfinished'), copy }), /button/)
})

test('codeHeader is opt-in, replaceable and independent of copy', () => {
  const header = /data-markflow-code-header/
  const codeHeader = lang => lang === 'js' ? 'JavaScript <JS>' : null
  assert.doesNotMatch(render({ copy:true }), header)
  assert.doesNotMatch(render({ codeHeader:false }), header)
  assert.match(render({ codeHeader }), /<bdi>JavaScript &lt;JS&gt;<\/bdi>/)
  assert.match(render({ copy:true, codeHeader:true }), /<bdi>js<\/bdi><div data-markflow-copy="code"/)
  assert.doesNotMatch(render({ codeHeader:true, headless:true }), header)
  assert.doesNotMatch(render({ codeHeader:true, document:parseDocument('~~~\nx\n~~~') }), header)
  assert.doesNotMatch(render({ codeHeader:true, document:parseDocument('~~~js\nx') }), header)
  assert.doesNotMatch(render({ codeHeader, renderBlock:()=>h('div',null,'host') }), header)
})
