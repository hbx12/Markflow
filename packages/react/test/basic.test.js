import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { parseDocument } from '@markflowjs/core'
import { Markflow } from '@markflowjs/react'
import { Markflow as Basic } from '@markflowjs/react/basic'

test('basic preserves ordinary rendering and leaves semantic content readable', () => {
  const render = (view, text) => renderToStaticMarkup(h(view, { document: parseDocument(text) }))
  const source = '## رحلة\n\nHello **東京** [blocked](javascript:noop)\n\n<img src="x">'
  assert.equal(render(Basic, source), render(Markflow, source))
  const tokens = ':icon[cpu,Chip]:\n\n~~~diagram\n{"title":"Trip","direction":"vertical","nodes":[{"id":"a","label":"A"}],"edges":[]}\n~~~'
  assert.match(render(Basic, tokens), /:icon\[cpu,Chip\]:/)
  assert.match(render(Basic, tokens), /data-language="diagram"/)
  assert.doesNotMatch(render(Markflow, tokens), /:icon\[cpu,Chip\]:|data-language="diagram"/)
})
