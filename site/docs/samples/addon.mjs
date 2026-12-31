import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { parseDocument } from '@markflowjs/core'
import { Markflow } from '@markflowjs/react'
import { createExtensions } from '@markflowjs/react/extensions'
import { installGate } from './gate-addon.mjs'

const base = createExtensions()
const active = installGate(base)
function show(registry, version) {
  const request = {component:'airport.gate',version,props:{gate:'B4'}}
  const document = parseDocument('~~~component\n'+JSON.stringify(request)+'\n~~~')
  return renderToStaticMarkup(createElement(Markflow,{document,...registry.props}))
}
console.log(show(active,1).includes('<bdi dir="ltr">B4</bdi>'),
  show(active,2).includes('<pre'), show(base,1).includes('<pre'))
