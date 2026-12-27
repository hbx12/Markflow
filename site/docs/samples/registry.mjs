import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { parseDocument } from '@markflowjs/core'
import { Markflow } from '@markflowjs/react'
import { createExtensions } from '@markflowjs/react/extensions'

const badge = { kind: 'component', id: 'trip.gate', version: 1, source: 'app' }
const base = createExtensions().add({
  ...badge,
  parse: props => Object.keys(props).length === 1 &&
    typeof props.gate === 'string' && /^[A-Z][0-9]{1,2}$/.test(props.gate)
    ? { gate: props.gate } : null,
  render: data => h('b', null, data.gate)
})
const registry = base.replace({ ...badge, render: data => h('em', null, data.gate) })
  .add({ kind: 'icon', id: 'trip:plane', version: 1, source: 'app',
    render: () => h('span', null, '✈') })
const request = { component: 'trip.gate', version: 1, props: { gate: 'B4' } }
const document = parseDocument(':icon[trip:plane, Flight]:\n\n~~~component\n'
  + JSON.stringify(request) + '\n~~~')
const html = renderToStaticMarkup(h(Markflow, { document, ...registry.props }))
console.log(html.includes('✈'), html.includes('<em>B4</em>'))
