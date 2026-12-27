import { parseDocument } from '@markflowjs/core'
import { readDiagram, iconParts } from '@markflowjs/core/semantic'

const graph = {
  version: 'D2', title: 'Request', direction: 'horizontal',
  nodes: [{ id: 'a', label: 'Browser' }, { id: 'b', label: 'Server' }],
  edges: [{ from: 'a', to: 'b' }],
  steps: [
    { id: 'send', focus: ['a'], text: 'Send' },
    { id: 'receive', focus: ['b'], text: 'Receive' }
  ]
}
const doc = parseDocument('~~~diagram\n' + JSON.stringify(graph) + '\n~~~')
console.log(readDiagram(doc.blocks[0], { steps: true }).steps.length)
const text = ':icon[globe, World]:'
console.log(iconParts(text, text).find(part => typeof part !== 'string').label)
