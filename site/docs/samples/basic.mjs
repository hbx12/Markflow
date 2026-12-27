import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { parseDocument } from '@markflowjs/core/commonmark'
import { Markflow } from '@markflowjs/react/basic'

const document = parseDocument('~~later~~')
console.log(renderToStaticMarkup(createElement(Markflow, { document, headless: true })))
