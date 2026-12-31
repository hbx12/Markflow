import { message } from './resume.mjs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { snapshotMessage, ArchivedMessage } from '@markflowjs/react/message'

const channels = { messageId:'reply', generation:1,
  sources:new Map([['schedule',{title:'Flight schedule'}]]),
  tools:new Map([['call',{name:'Lookup',state:'complete',summary:'Boarding'}]])
}
const saved = JSON.stringify(snapshotMessage(message,channels))
const html = renderToStaticMarkup(createElement(ArchivedMessage,{snapshot:JSON.parse(saved)}))
console.log(html.includes('Boarding'), html.includes('Flight schedule'),
  html.split('<strong>B4</strong>').length === 2, !saved.includes('untrusted'))
