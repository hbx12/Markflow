import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { snapshotMessage, MessageView, ArchivedMessage } from '@markflowjs/react/message'

const id = { messageId: 'reply', generation: 2 }
const message = { ...id, parts: [
  { id: 'p', kind: 'text', markdown: '**رحلة**' },
  { id: 's', kind: 'source', sourceId: 'schedule' },
  { id: 't', kind: 'tool', callId: 'gate' },
  { id: 'r', kind: 'surface', surfaceId: 'seat' }
] }
const channels = { ...id,
  sources: new Map([['schedule', { title: 'Schedule' }]]),
  tools: new Map([['gate', { name: 'Gate', state: 'complete', summary: 'B4' }]]),
  surfaces: new Map([['seat', 'Seat 4A']])
}
const live = renderToStaticMarkup(h(MessageView, { message, channels }))
const snapshot = snapshotMessage(message, channels)
const old = renderToStaticMarkup(h(ArchivedMessage, { snapshot }))
console.log(live.includes('Schedule'), old.includes('Recorded state'))
