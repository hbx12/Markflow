import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createDocument, applyInput } from '@markflowjs/core'
import { Markflow } from '@markflowjs/react'

const id = {messageId:'reply',generation:1}
const text = '**حجز** B4\r\n\r\n~~~js\r\nconst seat ='
const live = applyInput(createDocument(id),{...id,kind:'append',seq:1,text})
const stopped = applyInput(live,{...id,kind:'cancel',seq:2})
const late = applyInput(stopped,{...id,kind:'append',seq:3,text:'1'})
const html = renderToStaticMarkup(createElement(Markflow,{
  document:late, cancelView:'markdown'
}))
console.log(late.phase, late.source === text, html.includes('<strong>حجز</strong>'))
